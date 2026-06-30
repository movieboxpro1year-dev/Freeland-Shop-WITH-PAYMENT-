from __future__ import annotations
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from ..models import ProductUpdate
from .. import db
from ..security import get_current_admin
from ..serializers import serialize_doc
from ..config import settings

router = APIRouter()


@router.get("/public/products/{slug}")
async def get_public_product(slug: str):
    product = await db.products().find_one({"slug": slug, "active": True})
    if not product:
        raise HTTPException(404, "Produit introuvable")
    p = serialize_doc(product)
    return {
        "title": p.get("title"),
        "slug": p.get("slug"),
        "tagline": p.get("tagline"),
        "price": p.get("price"),
        "compare_at_price": p.get("compare_at_price"),
        "currency": p.get("currency", "DZD"),
        "features": p.get("features", []),
        "image_url": p.get("image_url"),
    }


@router.get("/product")
async def get_admin_product(_=Depends(get_current_admin)):
    product = await db.products().find_one({"slug": settings.storefront_product_slug or "freeland-catalog"})
    if not product:
        raise HTTPException(404, "Produit introuvable")
    return serialize_doc(product)


@router.put("/product")
async def update_product(body: ProductUpdate, _=Depends(get_current_admin)):
    slug = settings.storefront_product_slug or "freeland-catalog"
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    result = await db.products().update_one(
        {"slug": slug},
        {"$set": update_data},
        upsert=True,
    )
    product = await db.products().find_one({"slug": slug})
    return serialize_doc(product)
