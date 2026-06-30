from __future__ import annotations
from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List, Any
from datetime import datetime


# ─── PRODUCT ─────────────────────────────────────────────────────────────────

class ProductCreate(BaseModel):
    title: str
    slug: str
    tagline: Optional[str] = None
    description: Optional[str] = None
    price: float
    compare_at_price: Optional[float] = None
    currency: str = "DZD"
    features: List[str] = []
    image_url: Optional[str] = None
    active: bool = True
    # Delivery
    delivery_type: str = "redirect"  # file_url | license_key | redirect
    delivery_url: Optional[str] = None
    license_keys: List[str] = []
    delivery_email_subject: Optional[str] = None
    delivery_email_body: Optional[str] = None


class ProductUpdate(BaseModel):
    title: Optional[str] = None
    tagline: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    compare_at_price: Optional[float] = None
    features: Optional[List[str]] = None
    image_url: Optional[str] = None
    active: Optional[bool] = None
    delivery_type: Optional[str] = None
    delivery_url: Optional[str] = None
    license_keys: Optional[List[str]] = None
    delivery_email_subject: Optional[str] = None
    delivery_email_body: Optional[str] = None


class ProductPublic(BaseModel):
    title: str
    slug: str
    tagline: Optional[str] = None
    price: float
    compare_at_price: Optional[float] = None
    currency: str = "DZD"
    features: List[str] = []
    image_url: Optional[str] = None


# ─── ORDER ───────────────────────────────────────────────────────────────────

class CheckoutRequest(BaseModel):
    product_slug: str
    product_name: Optional[str] = None
    product_duration: Optional[str] = None
    product_price: Optional[float] = None
    firstname: str
    lastname: str
    email: EmailStr
    phone: Optional[str] = None
    address: Optional[str] = None


class OrderStatusResponse(BaseModel):
    order_id: str
    status: str
    completed: int
    download_link: Optional[str] = None
    rejection_reason: Optional[str] = None


class CommissionRequest(BaseModel):
    amount: float


# ─── AUTH ────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str  # email
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ─── SETTINGS ────────────────────────────────────────────────────────────────

class SettingsUpdate(BaseModel):
    store_name: Optional[str] = None
    slickpay_env: Optional[str] = None
    slickpay_account: Optional[str] = None
    slickpay_fees: Optional[int] = None
