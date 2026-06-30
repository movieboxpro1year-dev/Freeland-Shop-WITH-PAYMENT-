from __future__ import annotations
from motor.motor_asyncio import AsyncIOMotorClient
from .config import settings

_client: AsyncIOMotorClient | None = None


def get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(settings.mongo_uri)
    return _client


def get_db():
    return get_client()[settings.mongo_db]


def orders():
    return get_db()["orders"]


def products():
    return get_db()["products"]


def users():
    return get_db()["users"]


def app_settings():
    return get_db()["settings"]


async def ensure_indexes():
    db = get_db()
    await db["products"].create_index("slug", unique=True)
    await db["users"].create_index("email", unique=True)
    await db["orders"].create_index("invoice_id", sparse=True)
    await db["orders"].create_index("download_token", sparse=True)
    await db["orders"].create_index("created_at")
    await db["orders"].create_index("email")
