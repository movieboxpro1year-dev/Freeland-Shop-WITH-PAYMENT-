from __future__ import annotations
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import OAuth2PasswordRequestForm
from .. import db
from ..security import verify_password, create_access_token, get_current_admin

router = APIRouter()


@router.post("/auth/login")
async def login(form: OAuth2PasswordRequestForm = Depends()):
    user = await db.users().find_one({"email": form.username})
    if not user or not verify_password(form.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    token = create_access_token({"sub": user["email"]})
    return {"access_token": token, "token_type": "bearer"}


@router.get("/auth/me")
async def me(current_user=Depends(get_current_admin)):
    return {"email": current_user["email"], "is_admin": current_user.get("is_admin")}
