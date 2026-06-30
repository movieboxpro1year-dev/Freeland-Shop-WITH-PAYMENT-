from __future__ import annotations
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from .. import db
from ..security import get_current_admin
from ..serializers import serialize_doc

router = APIRouter()


@router.get("/dashboard/overview")
async def overview(_=Depends(get_current_admin)):
    orders_col = db.orders()

    # Revenue (paid + delivered orders)
    revenue_pipeline = [
        {"$match": {"status": {"$in": ["paid", "delivered"]}}},
        {"$group": {"_id": None, "total": {"$sum": "$product_price"}, "count": {"$sum": 1}}}
    ]
    revenue_result = await orders_col.aggregate(revenue_pipeline).to_list(1)
    revenue = revenue_result[0]["total"] if revenue_result else 0
    paid_count = revenue_result[0]["count"] if revenue_result else 0

    # Status counts
    delivered_count = await orders_col.count_documents({"status": "delivered"})
    pending_count = await orders_col.count_documents({"status": "pending"})
    failed_count = await orders_col.count_documents({"status": "failed"})
    total_count = await orders_col.count_documents({})

    aov = revenue / paid_count if paid_count else 0
    conversion = (paid_count / total_count * 100) if total_count else 0

    # 14-day revenue series
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    since = today - timedelta(days=13)
    series_pipeline = [
        {"$match": {"status": {"$in": ["paid", "delivered"]}, "paid_at": {"$gte": since}}},
        {"$group": {
            "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$paid_at"}},
            "revenue": {"$sum": "$product_price"},
            "count": {"$sum": 1},
        }},
        {"$sort": {"_id": 1}}
    ]
    series_raw = await orders_col.aggregate(series_pipeline).to_list(14)
    series = {s["_id"]: {"revenue": s["revenue"], "count": s["count"]} for s in series_raw}
    revenue_series = []
    for i in range(14):
        d = (since + timedelta(days=i)).strftime("%Y-%m-%d")
        revenue_series.append({"date": d, **(series.get(d) or {"revenue": 0, "count": 0})})

    # Top products
    top_pipeline = [
        {"$match": {"status": {"$in": ["paid", "delivered"]}}},
        {"$group": {"_id": "$product_name", "count": {"$sum": 1}, "revenue": {"$sum": "$product_price"}}},
        {"$sort": {"count": -1}},
        {"$limit": 5},
    ]
    top_products = await orders_col.aggregate(top_pipeline).to_list(5)

    # Recent orders
    recent = await orders_col.find().sort("created_at", -1).limit(5).to_list(5)

    return {
        "revenue": revenue,
        "paid_count": paid_count,
        "delivered_count": delivered_count,
        "pending_count": pending_count,
        "failed_count": failed_count,
        "total_count": total_count,
        "aov": round(aov, 2),
        "conversion": round(conversion, 1),
        "revenue_series": revenue_series,
        "top_products": [{"name": t["_id"], "count": t["count"], "revenue": t["revenue"]} for t in top_products],
        "recent_orders": [serialize_doc(o) for o in recent],
    }
