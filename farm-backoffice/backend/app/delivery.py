from __future__ import annotations
import secrets
from datetime import datetime
from typing import Optional
from . import db


async def send_email(to: str, subject: str, body: str):
    """Stub email sender — replace with SMTP/SendGrid in production."""
    print(f"[EMAIL STUB] To: {to}")
    print(f"[EMAIL STUB] Subject: {subject}")
    print(f"[EMAIL STUB] Body: {body[:200]}...")
    # TODO: integrate SMTP or SendGrid here
    # import smtplib / from sendgrid import ...


async def deliver_order(order: dict) -> Optional[str]:
    """
    Auto-deliver a digital product to the customer.
    Idempotent — will not deliver twice.
    Returns the download_link or None.
    """
    order_id = order.get("_id") or order.get("id")
    if not order_id:
        return None

    # Already delivered — idempotent guard
    if order.get("status") == "delivered":
        return order.get("download_link")

    # Look up product — orders store product info directly for multi-product catalog
    product_name = order.get("product_name", "Votre produit")
    product_slug = order.get("product_slug", "")
    delivery_url = order.get("delivery_url")
    license_key = None

    # Try to find the product in DB for delivery config
    product = None
    if product_slug:
        product = await db.products().find_one({"slug": product_slug})

    if product:
        delivery_type = product.get("delivery_type", "redirect")

        if delivery_type == "license_key":
            keys = product.get("license_keys", [])
            if not keys:
                print(f"[delivery] WARNING: No license keys left for {product_slug}")
                # Deliver without key — admin must re-deliver
            else:
                license_key = keys.pop(0)
                # Persist shrunken pool
                await db.products().update_one(
                    {"slug": product_slug},
                    {"$set": {"license_keys": keys}}
                )
            delivery_url = license_key

        elif delivery_type in ("file_url", "redirect"):
            delivery_url = product.get("delivery_url") or delivery_url

        # Build email content from product template
        email_subject = product.get("delivery_email_subject") or f"Votre commande — {product_name}"
        email_body_tpl = product.get("delivery_email_body") or (
            f"Merci pour votre commande !\n\n"
            f"Produit : {product_name}\n"
            f"{'Clé : ' + license_key if license_key else 'Lien : ' + (delivery_url or 'sera envoyé séparément')}\n\n"
            f"Support : Contactez-nous pour toute question.\n\nFreeland Shop"
        )
        email_body = email_body_tpl.replace("{delivery_url}", delivery_url or "").replace("{license_key}", license_key or "")
    else:
        # Generic delivery for catalog products without DB entry
        email_subject = f"Votre commande Freeland Shop — {product_name}"
        email_body = (
            f"Bonjour {order.get('firstname', '')},\n\n"
            f"Merci pour votre commande : {product_name} ({order.get('product_duration', '')}).\n\n"
            f"Votre accès sera traité manuellement et vous sera envoyé dans les plus brefs délais.\n\n"
            f"Freeland Shop"
        )

    # Generate tokenised download link
    token = secrets.token_urlsafe(32)
    download_link = f"{_get_api_url()}/api/download/{token}" if delivery_url else None

    from bson import ObjectId
    oid = ObjectId(order_id) if isinstance(order_id, str) else order_id

    await db.orders().update_one(
        {"_id": oid},
        {"$set": {
            "status": "delivered",
            "download_token": token,
            "download_link": download_link,
            "delivery_payload": delivery_url,
            "delivered_at": datetime.utcnow(),
            "email_sent": True,
        }}
    )

    # Increment sold count
    if product:
        await db.products().update_one({"slug": product_slug}, {"$inc": {"sold_count": 1}})

    # Send email (stub)
    await send_email(order.get("email", ""), email_subject, email_body)

    return download_link


def _get_api_url() -> str:
    from .config import settings
    return settings.public_api_url
