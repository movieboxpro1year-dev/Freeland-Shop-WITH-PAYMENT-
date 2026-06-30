from __future__ import annotations
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from bson import ObjectId
from .. import db
from ..security import get_current_admin
from ..serializers import serialize_doc, serialize_list
from .. import delivery as dlv

router = APIRouter()


@router.get("/orders")
async def list_orders(
    status: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    _=Depends(get_current_admin),
):
    query = {}
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"firstname": {"$regex": search, "$options": "i"}},
            {"lastname": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"product_name": {"$regex": search, "$options": "i"}},
        ]
    cursor = db.orders().find(query).sort("created_at", -1).skip(skip).limit(limit)
    orders = await cursor.to_list(length=limit)
    total = await db.orders().count_documents(query)
    return {"total": total, "orders": serialize_list(orders)}


@router.get("/orders/{order_id}")
async def get_order(order_id: str, _=Depends(get_current_admin)):
    try:
        oid = ObjectId(order_id)
    except Exception:
        raise HTTPException(404, "Commande introuvable")
    order = await db.orders().find_one({"_id": oid})
    if not order:
        raise HTTPException(404, "Commande introuvable")
    return serialize_doc(order)


@router.patch("/orders/{order_id}/status")
async def update_status(order_id: str, body: dict, _=Depends(get_current_admin)):
    try:
        oid = ObjectId(order_id)
    except Exception:
        raise HTTPException(404, "Commande introuvable")
    new_status = body.get("status")
    if new_status not in ("pending", "paid", "delivered", "failed", "refunded"):
        raise HTTPException(400, "Statut invalide")
    await db.orders().update_one({"_id": oid}, {"$set": {"status": new_status, "updated_at": datetime.utcnow()}})
    return {"ok": True}


@router.post("/orders/{order_id}/deliver")
async def manual_deliver(order_id: str, _=Depends(get_current_admin)):
    try:
        oid = ObjectId(order_id)
    except Exception:
        raise HTTPException(404, "Commande introuvable")
    order = await db.orders().find_one({"_id": oid})
    if not order:
        raise HTTPException(404, "Commande introuvable")
    # Reset delivered status to allow re-delivery
    await db.orders().update_one({"_id": oid}, {"$set": {"status": "paid"}})
    order["status"] = "paid"
    download_link = await dlv.deliver_order(order)
    return {"ok": True, "download_link": download_link}
