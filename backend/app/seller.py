import binascii
import json
import os
from base64 import b64decode
from pathlib import Path
from typing import Annotated, Literal
from urllib.parse import urlsplit
from uuid import UUID, uuid4

import psycopg
from fastapi import APIRouter, HTTPException, Response
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

from .config import get_settings

_BACKEND_ROOT = Path(__file__).resolve().parent.parent
router = APIRouter()


class Record(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


Name = Annotated[str, StringConstraints(min_length=1, max_length=120)]
Text = Annotated[str, StringConstraints(min_length=1, max_length=1000)]
Tag = Annotated[str, StringConstraints(min_length=1, max_length=100)]
Tags = Annotated[list[Tag], Field(max_length=30)]
Id = Annotated[str, StringConstraints(pattern=r"^[a-zA-Z0-9-]{1,64}$")]
Industry = Literal["Торговля", "Услуги", "Производство"]
Category = Literal[
    "Поддержка клиентов", "Продажи и CRM", "Документы", "Аналитика",
    "Автоматизация процессов", "Другое",
]


def seller_database_url() -> str:
    url = os.environ.get("DATABASE_URL") or get_settings().database_url
    return url.replace("postgresql+asyncpg://", "postgresql://")


def check_link(value: str) -> str:
    if value:
        try:
            url = urlsplit(value)
            if url.scheme in {"http", "https"} and url.hostname and not url.username and not url.password:
                return value
        except ValueError:
            pass
        raise ValueError("Укажите ссылку с http:// или https://")
    return value


class Profile(Record):
    name: Name
    city: str = Field(max_length=100)
    logo: str = Field(max_length=2_796_230)
    externalUrl: str = Field(default="", max_length=2000)
    description: Text
    technologies: Tags
    industries: list[Industry] = Field(max_length=3)
    experience: Name
    availability: Literal["Доступен для пилота", "Ограниченная доступность", "Недоступен"]

    validate_external_url = field_validator("externalUrl")(check_link)

    @field_validator("logo")
    @classmethod
    def validate_logo(cls, value):
        if not value.startswith("data:"):
            if len(value) > 2000:
                raise ValueError("Ссылка на фото слишком длинная")
            return check_link(value)

        header, _, payload = value.partition(",")
        try:
            photo = b64decode(payload, validate=True)
        except (ValueError, binascii.Error) as error:
            raise ValueError("Не удалось прочитать фото") from error
        matching_type = (
            (header == "data:image/jpeg;base64" and photo.startswith(b"\xff\xd8\xff"))
            or (header == "data:image/png;base64" and photo.startswith(b"\x89PNG\r\n\x1a\n"))
            or (header == "data:image/webp;base64" and photo[:4] == b"RIFF" and photo[8:12] == b"WEBP")
        )
        if not matching_type or len(photo) > 2 * 1024 * 1024:
            raise ValueError("Загрузите JPG, PNG или WebP размером до 2 МБ")
        return value


class Skill(Record):
    name: Name
    level: Literal["Начинающий", "Средний", "Эксперт"]


class Solution(Record):
    id: Id
    name: Name
    description: Text
    category: Category
    integrations: str = Field(max_length=200)
    price: int = Field(strict=True, ge=0, le=999_999_999)
    launch: Name
    demo: str = Field(max_length=2000)
    published: bool = Field(strict=True)

    validate_demo = field_validator("demo")(check_link)


class Case(Record):
    id: Id
    title: Name
    problem: Text
    work: Text
    technologies: Annotated[Tags, Field(min_length=1)]
    result: Text
    metrics: str = Field(min_length=1, max_length=240)
    link: str = Field(max_length=2000)
    image: str = Field(max_length=2000)

    validate_links = field_validator("link", "image")(check_link)


class WorkspaceUpdate(Record):
    revision: int = Field(strict=True, ge=0)
    profile: Profile | None = None
    skills: list[Skill] | None = Field(default=None, max_length=100)
    solutions: list[Solution] | None = Field(default=None, max_length=100)
    cases: list[Case] | None = Field(default=None, max_length=100)
    preferences: dict | None = None


class BuyerRequest(Record):
    solutionId: Id
    name: Name
    contact: Name
    kind: Literal["demo", "connection"]
    message: str = Field(default="", max_length=1000)


class CatalogApplication(Record):
    targetType: Literal["solution", "executor"] = "solution"
    solutionId: Id | None = None
    executorId: Id | None = None
    displayName: Name
    name: Name
    contact: Name
    message: str = Field(default="", max_length=1000)
    matchPercent: int | None = Field(default=None, ge=0, le=100)
    routeProblem: str = Field(default="", max_length=500)
    routeSolution: str = Field(default="", max_length=500)


class RequestDecision(Record):
    status: Literal["accepted", "declined"]


def connect():
    return psycopg.connect(seller_database_url(), row_factory=dict_row)


def init_seller_db() -> None:
    schema = (_BACKEND_ROOT / "schema.sql").read_text(encoding="utf-8")
    seed = json.loads((_BACKEND_ROOT / "seed.json").read_text(encoding="utf-8"))
    with connect() as db:
        db.execute(schema)
        migrate_buyer_requests(db)
        db.execute(
            "INSERT INTO seller_workspace (id, data) VALUES (1, %s) ON CONFLICT DO NOTHING",
            (Jsonb(seed),),
        )
        db.commit()


def migrate_buyer_requests(db) -> None:
    db.execute(
        "ALTER TABLE buyer_requests ADD COLUMN IF NOT EXISTS target_type text NOT NULL DEFAULT 'solution'"
    )
    db.execute("ALTER TABLE buyer_requests ADD COLUMN IF NOT EXISTS executor_id text")
    db.execute("ALTER TABLE buyer_requests ADD COLUMN IF NOT EXISTS executor_name text")
    db.execute("ALTER TABLE buyer_requests ADD COLUMN IF NOT EXISTS match_percent smallint")


def workspace(db, *, lock=False):
    sql = "SELECT revision, data FROM seller_workspace WHERE id = 1"
    return db.execute(sql + (" FOR UPDATE" if lock else "")).fetchone()


def snapshot(db, row):
    requests = db.execute(
        """SELECT id, solution_id AS "solutionId", solution_name AS "solutionName",
                  target_type AS "targetType", executor_id AS "executorId",
                  executor_name AS "executorName", match_percent AS "matchPercent",
                  name, contact, kind, message, status, created_at AS "createdAt"
           FROM buyer_requests ORDER BY created_at DESC, id"""
    ).fetchall()
    return {**row["data"], "revision": row["revision"], "requests": requests}


def unique(items, key):
    values = [item[key].casefold() for item in items]
    if len(set(values)) != len(values):
        raise HTTPException(422, "Повторяющиеся записи")


@router.get("/api/executor")
def get_workspace(response: Response):
    response.headers["Cache-Control"] = "no-store"
    with connect() as db:
        return snapshot(db, workspace(db))


@router.patch("/api/executor")
def update_workspace(update: WorkspaceUpdate):
    changes = update.model_dump(exclude={"revision"}, exclude_none=True)
    if not changes:
        raise HTTPException(422, "Укажите раздел для сохранения")
    with connect() as db:
        row = workspace(db, lock=True)
        if update.revision != row["revision"]:
            raise HTTPException(409, "Данные уже изменились. Обновите кабинет и повторите действие.")
        old = row["data"]
        if "profile" in changes:
            changes["profile"] = {**changes["profile"], "rating": old["profile"]["rating"]}
        if "skills" in changes:
            unique(changes["skills"], "name")
        if "solutions" in changes:
            unique(changes["solutions"], "id")
            kept = {item["id"] for item in changes["solutions"]}
            if any(item["id"] not in kept for item in old["solutions"]):
                raise HTTPException(422, "Для удаления решения используйте отдельное действие")
        if "preferences" in changes:
            merged = {**old.get("preferences", {}), **changes["preferences"]}
            for key, value in changes["preferences"].items():
                if isinstance(value, dict) and isinstance(merged.get(key), dict):
                    merged[key] = {**merged[key], **value}
            changes["preferences"] = merged
        if "cases" in changes:
            unique(changes["cases"], "id")
            trusted = {item["id"]: item for item in old["cases"] if item["confirmed"]}
            for item in changes["cases"]:
                if item["id"] in trusted and item != {k: v for k, v in trusted[item["id"]].items() if k != "confirmed"}:
                    raise HTTPException(422, "Подтверждённый кейс нельзя редактировать")
                if item["id"] not in trusted and not (item["link"] or item["image"]):
                    raise HTTPException(422, "Добавьте ссылку или изображение для кейса")
                item["confirmed"] = item["id"] in trusted
            if trusted.keys() - {item["id"] for item in changes["cases"]}:
                raise HTTPException(422, "Подтверждённые кейсы нельзя удалять")
        saved = db.execute(
            """UPDATE seller_workspace SET data = %s, revision = revision + 1
               WHERE id = 1 RETURNING revision, data""",
            (Jsonb({**old, **changes}),),
        ).fetchone()
        db.commit()
        return snapshot(db, saved)


@router.delete("/api/executor/solutions/{solution_id}")
def delete_solution(solution_id: Id):
    with connect() as db:
        row = workspace(db, lock=True)
        solutions = row["data"]["solutions"]
        remaining = [item for item in solutions if item["id"] != solution_id]
        if len(remaining) == len(solutions):
            return snapshot(db, row)
        saved = db.execute(
            """UPDATE seller_workspace
               SET data = jsonb_set(data, '{solutions}', %s), revision = revision + 1
               WHERE id = 1 RETURNING revision, data""",
            (Jsonb(remaining),),
        ).fetchone()
        db.commit()
        return snapshot(db, saved)


@router.get("/api/catalog/solutions")
def get_catalog():
    with connect() as db:
        return [item for item in workspace(db)["data"]["solutions"] if item["published"]]


@router.get("/api/executor/notifications")
def executor_notifications():
    with connect() as db:
        row = db.execute(
            "SELECT count(*)::int AS count FROM buyer_requests WHERE status = 'new'"
        ).fetchone()
        return {"newRequests": row["count"]}


def build_application_message(body: CatalogApplication) -> str:
    lines = []
    if body.routeProblem:
        lines.append(f"Задача заказчика: {body.routeProblem}")
    if body.routeSolution:
        lines.append(f"Решение в маршруте: {body.routeSolution}")
    if body.matchPercent is not None:
        lines.append(f"Метч с подбором: {body.matchPercent}%")
    if body.message.strip():
        lines.append(body.message.strip())
    return "\n".join(lines) or "Заявка с лендинга (подбор каталога)."


@router.post("/api/catalog/applications", status_code=201)
def create_catalog_application(body: CatalogApplication):
    if body.targetType == "executor":
        if not body.executorId:
            raise HTTPException(422, "Укажите исполнителя")
        solution_id = f"executor:{body.executorId}"
        solution_name = body.displayName
        executor_id = body.executorId
        executor_name = body.displayName
        target_type = "executor"
    else:
        executor_id = None
        executor_name = None
        target_type = "solution"
        solution_id = body.solutionId or "hero-solution"
        with connect() as db:
            solutions = workspace(db)["data"]["solutions"]
            published = next(
                (item for item in solutions if item["id"] == body.solutionId and item["published"]),
                None,
            )
        solution_name = published["name"] if published else body.displayName

    message = build_application_message(body)
    request_id = uuid4()
    with connect() as db:
        db.execute(
            """INSERT INTO buyer_requests (
                 id, solution_id, solution_name, target_type, executor_id, executor_name,
                 match_percent, name, contact, kind, message
               ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (
                request_id,
                solution_id,
                solution_name,
                target_type,
                executor_id,
                executor_name,
                body.matchPercent,
                body.name,
                body.contact,
                "connection",
                message,
            ),
        )
        db.commit()
    return {"id": request_id, "status": "new"}


@router.post("/api/catalog/requests", status_code=201)
def create_request(body: BuyerRequest):
    with connect() as db:
        solutions = workspace(db, lock=True)["data"]["solutions"]
        solution = next((item for item in solutions if item["id"] == body.solutionId and item["published"]), None)
        if not solution:
            raise HTTPException(404, "Решение недоступно")
        request_id = uuid4()
        db.execute(
            """INSERT INTO buyer_requests (
                 id, solution_id, solution_name, target_type, name, contact, kind, message
               ) VALUES (%s, %s, %s, 'solution', %s, %s, %s, %s)""",
            (request_id, body.solutionId, solution["name"], body.name, body.contact, body.kind, body.message),
        )
        db.commit()
        return {"id": request_id, "status": "new"}


@router.patch("/api/executor/requests/{request_id}")
def decide_request(request_id: UUID, body: RequestDecision):
    with connect() as db:
        row = db.execute(
            "SELECT status FROM buyer_requests WHERE id = %s FOR UPDATE", (request_id,)
        ).fetchone()
        if not row:
            raise HTTPException(404, "Заявка не найдена")
        if row["status"] not in {"new", body.status}:
            raise HTTPException(409, "По заявке уже принято решение")
        db.execute(
            "UPDATE buyer_requests SET status = %s WHERE id = %s", (body.status, request_id)
        )
        db.commit()
        return snapshot(db, workspace(db))