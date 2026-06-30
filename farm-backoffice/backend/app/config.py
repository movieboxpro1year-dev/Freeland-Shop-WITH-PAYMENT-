from __future__ import annotations
from pydantic_settings import BaseSettings
from pydantic import computed_field
from typing import Optional


class Settings(BaseSettings):
    # MongoDB
    mongo_uri: str = "mongodb://localhost:27017"
    mongo_db: str = "freeland_shop"

    # Admin
    admin_email: str = "admin@freeland.shop"
    admin_password: str = "changeme123"

    # JWT
    jwt_secret: str = "change-this-super-secret-jwt-key"
    jwt_expiry_hours: int = 72

    # SlickPay
    slickpay_key: str = ""
    slickpay_env: str = "production"  # "sandbox" or "production"
    slickpay_account: Optional[str] = None
    slickpay_webhook_signature: str = "your-webhook-secret"
    slickpay_fees: int = 100

    # URLs
    public_api_url: str = "http://localhost:8000"
    storefront_return_url: str = "http://localhost:3000/payment-return.html"
    cors_origins: str = "http://localhost:3000,http://localhost:5173"

    # Store
    store_name: str = "Freeland Shop"
    storefront_product_slug: str = ""

    @computed_field
    @property
    def slickpay_base_url(self) -> str:
        if self.slickpay_env == "sandbox":
            return "https://devapi.slick-pay.com/api/v2"
        return "https://prodapi.slick-pay.com/api/v2"

    @computed_field
    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
