from __future__ import annotations
import re
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .db import ensure_indexes
from .seed import seed
from .routers import auth, orders, product, dashboard, settings_router, checkout


@asynccontextmanager
async def lifespan(app: FastAPI):
    await ensure_indexes()
    await seed()
    yield


app = FastAPI(title="Freeland Shop API", version="1.0.0", lifespan=lifespan)

# CORS
cors_origins = settings.cors_origins_list
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex=r"http://localhost:\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers — all under /api
app.include_router(auth.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(product.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(settings_router.router, prefix="/api")
app.include_router(checkout.router, prefix="/api")


@app.get("/api/health")
async def health():
    return {"status": "ok", "store": settings.store_name}
