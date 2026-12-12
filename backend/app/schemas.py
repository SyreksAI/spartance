from datetime import datetime

from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class AuthRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(default="Заказчик", min_length=2, max_length=160)
    organization: str = Field(default="ООО «Демо Ритейл»", min_length=2, max_length=160)
    role: Literal["customer", "executor"] = "customer"


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class PasswordChangeRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    organization_id: int
    role: str


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    priority: str = Field(default="Средний", max_length=32)
    due_date: str | None = Field(default=None, max_length=32)


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    priority: str | None = Field(default=None, max_length=32)
    due_date: str | None = Field(default=None, max_length=32)
    status: str | None = Field(default=None, max_length=32)


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    priority: str
    due_date: str | None
    status: str
    created_at: datetime


class DiagnosticCreate(BaseModel):
    problem: str = Field(min_length=1, max_length=500)


class DiagnosticResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    problem: str
    solution: str | None
    effect: str | None
    pilot: str | None
    status: str
    created_at: datetime


class PilotResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    title: str
    status: str
    progress: int
    budget: int
    created_at: datetime
