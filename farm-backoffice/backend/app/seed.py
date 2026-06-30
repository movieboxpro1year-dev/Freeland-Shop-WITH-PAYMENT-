from __future__ import annotations
from datetime import datetime
from . import db
from .security import hash_password
from .config import settings


async def seed():
    """Create admin user and seed default product if missing."""
    # Admin user
    existing_admin = await db.users().find_one({"email": settings.admin_email})
    if not existing_admin:
        await db.users().insert_one({
            "email": settings.admin_email,
            "password_hash": hash_password(settings.admin_password),
            "is_admin": True,
            "created_at": datetime.utcnow(),
        })
        print(f"[seed] Admin created: {settings.admin_email}")

    # Default product (multi-product catalog — we seed a generic "store info" product)
    # In Freeland Shop, products come from the frontend catalog
    # We seed one representative product for the admin panel demo
    existing_product = await db.products().find_one({"slug": "freeland-catalog"})
    if not existing_product:
        await db.products().insert_one({
            "slug": "freeland-catalog",
            "title": "Freeland Shop — Catalogue",
            "tagline": "Abonnements premium livrés instantanément",
            "description": "Netflix, Claude AI, Spotify, ChatGPT, Adobe et bien plus.",
            "price": 2000,
            "compare_at_price": None,
            "currency": "DZD",
            "features": [
                "Livraison instantanée après paiement",
                "Paiement CIB / EDAHABIA via SATIM",
                "Support client 7j/7",
                "Accès immédiat à votre abonnement",
            ],
            "image_url": None,
            "active": True,
            "delivery_type": "redirect",
            "delivery_url": None,
            "license_keys": [],
            "delivery_email_subject": "Votre commande Freeland Shop",
            "delivery_email_body": "Merci pour votre commande ! Voici votre accès : {delivery_url}",
            "sold_count": 0,
            "created_at": datetime.utcnow(),
        })
        print("[seed] Default product seeded.")
    else:
        # Backfill missing fields
        update = {}
        if not existing_product.get("tagline"):
            update["tagline"] = "Abonnements premium livrés instantanément"
        if not existing_product.get("features"):
            update["features"] = [
                "Livraison instantanée après paiement",
                "Paiement CIB / EDAHABIA via SATIM",
                "Support client 7j/7",
            ]
        if update:
            await db.products().update_one({"slug": "freeland-catalog"}, {"$set": update})
