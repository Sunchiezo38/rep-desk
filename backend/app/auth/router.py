from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database import get_db
from app.auth import service, schemas

router = APIRouter()


def _auth_response(user) -> schemas.AuthResponse:
    uid = str(user.id)
    return schemas.AuthResponse(
        access_token=service.create_access_token(uid, user.role),
        refresh_token=service.create_refresh_token(uid),
        user=schemas.UserResponse(id=uid, email=user.email, name=user.name, role=user.role),
    )


@router.post("/register", response_model=schemas.AuthResponse)
async def register(body: schemas.RegisterRequest, db: AsyncSession = Depends(get_db)):
    if await service.get_user_by_email(db, body.email):
        raise HTTPException(400, "Email already registered")
    user = await service.create_user(db, body.email, body.password, body.name)
    return _auth_response(user)


@router.post("/login", response_model=schemas.AuthResponse)
async def login(body: schemas.LoginRequest, db: AsyncSession = Depends(get_db)):
    user = await service.get_user_by_email(db, body.email)
    if not user or not service.verify_password(body.password, user.password_hash):
        raise HTTPException(401, "Invalid credentials")
    return _auth_response(user)


@router.post("/refresh", response_model=schemas.AuthResponse)
async def refresh(body: schemas.RefreshRequest, db: AsyncSession = Depends(get_db)):
    payload = service.decode_token(body.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(401, "Invalid refresh token")
    user = await service.get_user_by_id(db, payload["sub"])
    if not user:
        raise HTTPException(401, "User not found")
    return _auth_response(user)
