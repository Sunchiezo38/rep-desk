from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database import get_db
from app.auth.service import decode_token, get_user_by_id
from app.auth.models import User

security = HTTPBearer()


async def get_current_user(
    creds: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    payload = decode_token(creds.credentials)
    if not payload or payload.get("type") == "refresh":
        raise HTTPException(401, "Invalid token")
    user = await get_user_by_id(db, payload["sub"])
    if not user:
        raise HTTPException(401, "User not found")
    return user
