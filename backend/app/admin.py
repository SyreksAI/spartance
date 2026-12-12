from datetime import datetime, timedelta, timezone
from hmac import compare_digest
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from jose import JWTError, jwt
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from .config import get_settings
from .db import get_session, redis_client
from .models import Diagnostic, Organization, Pilot, Task, User

router = APIRouter(prefix="/api/admin", tags=["admin"])


class AdminLogin(BaseModel):
    password: str


def require_admin(authorization: Annotated[str | None, Header()] = None) -> None:
    token = authorization.removeprefix("Bearer ") if authorization else ""
    try:
        payload = jwt.decode(token, get_settings().jwt_secret, algorithms=["HS256"])
        if payload.get("scope") == "admin" and payload.get("sub") == "admin":
            return
    except JWTError:
        pass
    raise HTTPException(status_code=401, detail="Требуется вход администратора")


@router.post("/login")
async def admin_login(payload: AdminLogin, request: Request) -> dict[str, str]:
    settings = get_settings()
    if not settings.admin_password:
        raise HTTPException(status_code=503, detail="Пароль администратора не настроен")
    address = request.client.host if request.client else "unknown"
    key = f"admin:attempts:{address}"
    attempts = await redis_client.get(key)
    if attempts and int(attempts) >= 5:
        raise HTTPException(status_code=429, detail="Слишком много попыток. Попробуйте через 15 минут")
    if not compare_digest(payload.password, settings.admin_password):
        count = await redis_client.incr(key)
        if count == 1:
            await redis_client.expire(key, 900)
        raise HTTPException(status_code=401, detail="Неверный пароль")
    await redis_client.delete(key)
    expires = datetime.now(timezone.utc) + timedelta(hours=2)
    token = jwt.encode({"sub": "admin", "scope": "admin", "exp": expires}, settings.jwt_secret, algorithm="HS256")
    return {"access_token": token, "token_type": "bearer"}


@router.get("/stats", dependencies=[Depends(require_admin)])
async def admin_stats(session: Annotated[AsyncSession, Depends(get_session)]) -> dict:
    async def count(model, condition=None):
        query = select(func.count()).select_from(model)
        return await session.scalar(query.where(condition) if condition is not None else query) or 0

    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    recent = await session.execute(
        select(User, Organization.name)
        .join(Organization, User.organization_id == Organization.id)
        .order_by(User.created_at.desc(), User.id.desc())
    )
    return {
        "totals": {
            "users": await count(User),
            "customers": await count(User, User.role == "customer"),
            "executors": await count(User, User.role == "executor"),
            "organizations": await count(Organization),
            "tasks": await count(Task),
            "diagnostics": await count(Diagnostic),
            "pilots": await count(Pilot),
            "new_users_7d": await count(User, User.created_at >= week_ago),
        },
        "recent_users": [
            {"id": user.id, "name": user.full_name, "email": user.email, "role": user.role,
             "organization": organization, "created_at": user.created_at.isoformat()}
            for user, organization in recent
        ],
    }
