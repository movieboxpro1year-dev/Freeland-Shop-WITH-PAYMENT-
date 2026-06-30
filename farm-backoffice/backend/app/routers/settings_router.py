from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException
from .. import db, slickpay as sp
from ..security import get_current_admin
from ..config import settings
from ..models import SettingsUpdate

router = APIRouter()


@router.get("/settings")
async def get_settings(_=Depends(get_current_admin)):
    return {
        "store_name": settings.store_name,
        "slickpay_env": settings.slickpay_env,
        "slickpay_account": settings.slickpay_account,
        "slickpay_fees": settings.slickpay_fees,
        "key_configured": bool(settings.slickpay_key),
    }


@router.get("/settings/slickpay/health")
async def slickpay_health(_=Depends(get_current_admin)):
    if not settings.slickpay_key:
        return {"ok": False, "reason": "Clé SlickPay non configurée"}
    try:
        accounts = await sp.list_accounts()
        return {
            "ok": True,
            "authenticated": True,
            "accounts": len(accounts),
            "has_rib": len(accounts) > 0,
            "accounts_list": [
                {"id": a.get("id"), "title": a.get("title"), "default": a.get("default")}
                for a in accounts
            ],
        }
    except sp.SlickPayError as e:
        return {"ok": False, "authenticated": False, "reason": e.message}
