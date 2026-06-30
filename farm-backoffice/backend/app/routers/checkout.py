from __future__ import annotations
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, HTTPException, Request, Header
from bson import ObjectId
from .. import db, slickpay as sp, delivery as dlv
from ..models import CheckoutRequest, CommissionRequest
from ..serializers import serialize_doc
from ..config import settings

router = APIRouter()


# ─── COMMISSION ──────────────────────────────────────────────────────────────

@router.post("/checkout/commission")
async def get_commission(body: CommissionRequest):
    try:
        data = await sp.commission(body.amount)
        return {
            "amount": body.amount,
            "total": data.get("amount", body.amount),
            "commission": data.get("commission", 0),
        }
    except sp.SlickPayError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)


# ─── CREATE ORDER + INVOICE ──────────────────────────────────────────────────

@router.post("/checkout")
async def create_checkout(body: CheckoutRequest):
    # Build order
    product_name = body.product_name or body.product_slug
    product_price = body.product_price or 2000

    order_doc = {
        "product_slug": body.product_slug,
        "product_name": product_name,
        "product_duration": body.product_duration,
        "product_price": product_price,
        "firstname": body.firstname,
        "lastname": body.lastname,
        "email": str(body.email),
        "phone": body.phone,
        "address": body.address,
        "status": "pending",
        "completed": 0,
        "invoice_id": None,
        "payment_url": None,
        "download_link": None,
        "download_token": None,
        "rejection_reason": None,
        "created_at": datetime.utcnow(),
    }

    result = await db.orders().insert_one(order_doc)
    order_id = str(result.inserted_id)

    # Build return URL with order id
    return_url = f"{settings.storefront_return_url}?order={order_id}"
    webhook_url = f"{settings.public_api_url}/api/webhooks/slickpay"

    # Create SlickPay invoice
    try:
        invoice = await sp.create_invoice(
            amount=product_price,
            items=[{
                "name": f"{product_name}{(' — ' + body.product_duration) if body.product_duration else ''}",
                "price": int(product_price),
                "quantity": 1,
            }],
            return_url=return_url,
            firstname=body.firstname,
            lastname=body.lastname,
            email=str(body.email),
            phone=body.phone,
            webhook_url=webhook_url,
            webhook_signature=settings.slickpay_webhook_signature,
            webhook_meta_data={"order_id": order_id},
        )
    except sp.SlickPayError as e:
        await db.orders().update_one(
            {"_id": ObjectId(order_id)},
            {"$set": {"status": "failed", "rejection_reason": e.message}}
        )
        status_code = 503 if e.no_rib else e.status_code
        raise HTTPException(status_code=status_code, detail=e.message)

    # Store invoice details
    invoice_id = invoice.get("id")
    payment_url = invoice.get("url")  # Root-level SATIM URL

    await db.orders().update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"invoice_id": invoice_id, "payment_url": payment_url}}
    )

    return {
        "order_id": order_id,
        "payment_url": payment_url,
        "amount": product_price,
    }


# ─── STATUS CHECK ─────────────────────────────────────────────────────────────

@router.get("/checkout/status/{order_id}")
async def check_status(order_id: str):
    try:
        oid = ObjectId(order_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Commande introuvable")

    order = await db.orders().find_one({"_id": oid})
    if not order:
        raise HTTPException(status_code=404, detail="Commande introuvable")

    # Already delivered
    if order.get("status") == "delivered":
        return {
            "order_id": order_id,
            "status": "delivered",
            "completed": 1,
            "download_link": order.get("download_link"),
            "rejection_reason": None,
        }

    # Already paid but not yet delivered
    if order.get("status") == "paid":
        download_link = await dlv.deliver_order(order)
        return {
            "order_id": order_id,
            "status": "delivered",
            "completed": 1,
            "download_link": download_link,
            "rejection_reason": None,
        }

    # Still pending — poll SlickPay
    invoice_id = order.get("invoice_id")
    if not invoice_id:
        return {
            "order_id": order_id,
            "status": order.get("status", "pending"),
            "completed": 0,
            "download_link": None,
            "rejection_reason": order.get("rejection_reason"),
        }

    try:
        sp_data = await sp.get_invoice(invoice_id)
    except sp.SlickPayError:
        return {
            "order_id": order_id,
            "status": "pending",
            "completed": 0,
            "download_link": None,
            "rejection_reason": order.get("rejection_reason"),
        }

    if sp_data.get("completed") == 1:
        await db.orders().update_one(
            {"_id": oid},
            {"$set": {"status": "paid", "completed": 1, "paid_at": datetime.utcnow()}}
        )
        order = await db.orders().find_one({"_id": oid})
        download_link = await dlv.deliver_order(order)
        return {
            "order_id": order_id,
            "status": "delivered",
            "completed": 1,
            "download_link": download_link,
            "rejection_reason": None,
        }

    rejection = sp_data.get("data", {}).get("rejection_reason") or sp_data.get("rejection_reason")
    return {
        "order_id": order_id,
        "status": order.get("status", "pending"),
        "completed": 0,
        "download_link": None,
        "rejection_reason": rejection,
    }


# ─── WEBHOOK ──────────────────────────────────────────────────────────────────

@router.post("/webhooks/slickpay")
async def slickpay_webhook(request: Request):
    body = await request.json()

    # Verify signature
    sig_header = request.headers.get("x-slickpay-signature") or body.get("webhook_signature")
    if sig_header and sig_header != settings.slickpay_webhook_signature:
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    # Find order
    meta = body.get("webhook_meta_data") or body.get("meta_data") or {}
    order_id = meta.get("order_id")
    invoice_id = body.get("id") or body.get("data", {}).get("id")

    order = None
    if order_id:
        try:
            order = await db.orders().find_one({"_id": ObjectId(order_id)})
        except Exception:
            pass
    if not order and invoice_id:
        order = await db.orders().find_one({"invoice_id": invoice_id})

    if not order:
        return {"ok": False, "reason": "order not found"}

    completed = body.get("completed") or body.get("data", {}).get("completed", 0)
    if completed == 1 and order.get("status") not in ("paid", "delivered"):
        await db.orders().update_one(
            {"_id": order["_id"]},
            {"$set": {"status": "paid", "completed": 1, "paid_at": datetime.utcnow()}}
        )
        order = await db.orders().find_one({"_id": order["_id"]})
        await dlv.deliver_order(order)

    return {"ok": True}


# ─── DOWNLOAD ─────────────────────────────────────────────────────────────────

from fastapi.responses import RedirectResponse, JSONResponse

@router.get("/download/{token}")
async def download(token: str):
    order = await db.orders().find_one({"download_token": token})
    if not order:
        raise HTTPException(status_code=404, detail="Lien invalide ou expiré")
    if order.get("status") != "delivered":
        raise HTTPException(status_code=403, detail="Accès non autorisé")

    payload = order.get("delivery_payload")
    if payload and payload.startswith("http"):
        return RedirectResponse(url=payload)

    return JSONResponse({
        "product": order.get("product_name"),
        "payload": payload or "Votre accès sera communiqué par email.",
    })
