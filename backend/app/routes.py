from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .db import get_session
from .diagnostics import analyze_with_cache
from .dependencies import current_user
from .models import Diagnostic, Organization, Pilot, Task, User
from .schemas import (
    AuthRequest,
    DiagnosticCreate,
    DiagnosticResponse,
    PasswordChangeRequest,
    PilotResponse,
    TaskCreate,
    TaskResponse,
    TaskUpdate,
    TokenResponse,
    UserResponse,
)
from .security import create_access_token, hash_password, verify_password


router = APIRouter(prefix="/api")


@router.get("/health")
async def health(session: Annotated[AsyncSession, Depends(get_session)]) -> dict[str, str]:
    await session.execute(select(1))
    return {"status": "ok"}


@router.post("/auth/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: AuthRequest, session: Annotated[AsyncSession, Depends(get_session)]) -> TokenResponse:
    existing = await session.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(status_code=409, detail="Пользователь уже зарегистрирован")

    organization = await session.scalar(select(Organization).where(Organization.name == payload.organization))
    if not organization:
        organization = Organization(name=payload.organization)
        session.add(organization)
        await session.flush()

    user = User(
        email=payload.email.lower(),
        full_name=payload.full_name,
        password_hash=hash_password(payload.password),
        role=payload.role,
        organization_id=organization.id,
    )
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return TokenResponse(access_token=create_access_token(user.id))


@router.post("/auth/login", response_model=TokenResponse)
async def login(payload: AuthRequest, session: Annotated[AsyncSession, Depends(get_session)]) -> TokenResponse:
    user = await session.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
    if user.role != payload.role:
        account_role = "исполнитель" if user.role == "executor" else "заказчик"
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Этот аккаунт зарегистрирован как {account_role}. Выберите соответствующую роль.",
        )
    return TokenResponse(access_token=create_access_token(user.id))


@router.get("/auth/me", response_model=UserResponse)
async def me(user: Annotated[User, Depends(current_user)]) -> UserResponse:
    return user


@router.post("/auth/change-password")
async def change_password(
    payload: PasswordChangeRequest,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[AsyncSession, Depends(get_session)],
) -> dict[str, bool]:
    if not verify_password(payload.current_password, user.password_hash):
        raise HTTPException(status_code=400, detail="Текущий пароль указан неверно")
    user.password_hash = hash_password(payload.new_password)
    await session.commit()
    return {"ok": True}


@router.get("/tasks", response_model=list[TaskResponse])
async def list_tasks(
    user: Annotated[User, Depends(current_user)], session: Annotated[AsyncSession, Depends(get_session)]
) -> list[Task]:
    result = await session.scalars(
        select(Task).where(Task.organization_id == user.organization_id).order_by(Task.created_at.desc())
    )
    return list(result)


@router.post("/tasks", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    payload: TaskCreate,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[AsyncSession, Depends(get_session)],
) -> Task:
    task = Task(**payload.model_dump(), organization_id=user.organization_id)
    session.add(task)
    await session.commit()
    await session.refresh(task)
    return task


@router.patch("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: int,
    payload: TaskUpdate,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[AsyncSession, Depends(get_session)],
) -> Task:
    task = await session.scalar(select(Task).where(Task.id == task_id, Task.organization_id == user.organization_id))
    if not task:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, key, value)
    await session.commit()
    await session.refresh(task)
    return task


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[AsyncSession, Depends(get_session)],
) -> None:
    task = await session.scalar(select(Task).where(Task.id == task_id, Task.organization_id == user.organization_id))
    if not task:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    await session.delete(task)
    await session.commit()


@router.post("/diagnostics", response_model=DiagnosticResponse, status_code=status.HTTP_201_CREATED)
async def create_diagnostic(
    payload: DiagnosticCreate,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[AsyncSession, Depends(get_session)],
) -> Diagnostic:
    result = await analyze_with_cache(payload.problem)
    diagnostic = Diagnostic(problem=payload.problem, organization_id=user.organization_id, **result, status="Готово")
    session.add(diagnostic)
    await session.commit()
    await session.refresh(diagnostic)
    return diagnostic


@router.get("/diagnostics", response_model=list[DiagnosticResponse])
async def list_diagnostics(
    user: Annotated[User, Depends(current_user)], session: Annotated[AsyncSession, Depends(get_session)]
) -> list[Diagnostic]:
    result = await session.scalars(
        select(Diagnostic)
        .where(Diagnostic.organization_id == user.organization_id)
        .order_by(Diagnostic.created_at.desc())
    )
    return list(result)


@router.get("/pilots", response_model=list[PilotResponse])
async def list_pilots(
    user: Annotated[User, Depends(current_user)], session: Annotated[AsyncSession, Depends(get_session)]
) -> list[Pilot]:
    result = await session.scalars(select(Pilot).where(Pilot.organization_id == user.organization_id))
    return list(result)
