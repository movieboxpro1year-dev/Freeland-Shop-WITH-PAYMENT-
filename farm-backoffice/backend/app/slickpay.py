from __future__ import annotations
import httpx
from typing import Optional
from .config import settings


class SlickPayError(Exception):
    def __init__(self, message: str, status_code: int = 400, no_rib: bool = False):
        self.message = message
        self.status_code = status_code
        self.no_rib = no_rib
        super().__init__(message)


def _headers() -> dict:
    return {
        "Authorization": f"Bearer {settings.slickpay_key}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }


def _base() -> str:
    return settings.slickpay_base_url


async def commission(amount: float) -> dict:
    """Calculate commission for a given amount."""
    async with httpx.AsyncClient(timeout=15) as client:
        res = await client.post(
            f"{_base()}/users/invoices/commission",
            json={"amount": amount},
            headers=_headers(),
        )
        if res.status_code != 200:
            raise SlickPayError(f"Commission error: {res.text}", res.status_code)
        return res.json()


async def create_invoice(
    amount: float,
    items: list[dict],
    return_url: str,
    firstname: str,
    lastname: str,
    email: str,
    phone: Optional[str] = None,
    address: Optional[str] = None,
    fees: Optional[int] = None,
    account: Optional[str] = None,
    webhook_url: Optional[str] = None,
    webhook_signature: Optional[str] = None,
    webhook_meta_data: Optional[dict] = None,
) -> dict:
    """Create a SlickPay invoice and return the response including payment URL."""
    payload: dict = {
        "amount": int(amount),
        "items": items,
        "url": return_url,
        "fees": fees if fees is not None else settings.slickpay_fees,
        "firstname": firstname,
        "lastname": lastname,
        "email": email,
    }
    if phone:
        payload["phone"] = phone
    if address:
        payload["address"] = address
    if account or settings.slickpay_account:
        payload["account"] = account or settings.slickpay_account
    if webhook_url:
        payload["webhook_url"] = webhook_url
    if webhook_signature:
        payload["webhook_signature"] = webhook_signature
    if webhook_meta_data:
        payload["webhook_meta_data"] = webhook_meta_data

    async with httpx.AsyncClient(timeout=20) as client:
        res = await client.post(
            f"{_base()}/users/invoices",
            json=payload,
            headers=_headers(),
        )
        data = res.json()

        # Detect no-RIB "Server Error" (empty accounts list causes generic failure)
        if res.status_code >= 500 or (isinstance(data, dict) and "Server Error" in str(data.get("message", ""))):
            raise SlickPayError(
                "Aucun RIB lié au compte SlickPay. Ajoutez un RIB dans le tableau de bord SlickPay.",
                503,
                no_rib=True,
            )

        if res.status_code not in (200, 201) or not data.get("success"):
            msg = data.get("message") or str(data)
            raise SlickPayError(msg, res.status_code)

        return data


async def get_invoice(invoice_id: int) -> dict:
    """Get invoice status by ID."""
    async with httpx.AsyncClient(timeout=15) as client:
        res = await client.get(
            f"{_base()}/users/invoices/{invoice_id}",
            headers=_headers(),
        )
        if res.status_code != 200:
            raise SlickPayError(f"Invoice fetch error: {res.text}", res.status_code)
        return res.json()


async def list_accounts() -> list:
    """List bank accounts linked to merchant."""
    async with httpx.AsyncClient(timeout=15) as client:
        res = await client.get(
            f"{_base()}/users/accounts",
            headers=_headers(),
        )
        if res.status_code != 200:
            raise SlickPayError(f"Accounts error: {res.text}", res.status_code)
        return res.json().get("data", [])
