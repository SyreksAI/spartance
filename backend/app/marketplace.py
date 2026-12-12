from datetime import datetime
from pathlib import Path
import sqlite3

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

DB_PATH = Path(__file__).resolve().parent.parent / "marketplace.sqlite3"
router = APIRouter(tags=["marketplace"])


def db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys=ON")
    return connection


def init_marketplace_db() -> None:
    connection = db()
    connection.executescript(
        """
      CREATE TABLE IF NOT EXISTS sellers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, verified INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS projects (id INTEGER PRIMARY KEY, seller_id INTEGER NOT NULL REFERENCES sellers(id), title TEXT NOT NULL, description TEXT NOT NULL, category TEXT NOT NULL, format TEXT NOT NULL, price INTEGER NOT NULL, timeline TEXT NOT NULL, verified INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'published', created_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS applications (id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES projects(id), contact_name TEXT NOT NULL, contact_email TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL);
    """
    )
    if not connection.execute("SELECT 1 FROM sellers LIMIT 1").fetchone():
        connection.execute("INSERT INTO sellers(name,verified) VALUES('Demo Executor',1)")
        seller_id = connection.execute("SELECT last_insert_rowid() AS id").fetchone()["id"]
        now = datetime.utcnow().isoformat()
        projects = [
            (
                "AI-квалификация лидов для отдела продаж",
                "Готовый модуль для сайта и Telegram: задаёт вопросы, оценивает лид и создаёт сделку в CRM.",
                "sales",
                "ready",
                120000,
                "пилот 14 дней",
                1,
            ),
            (
                "Ассистент поддержки на базе знаний компании",
                "AI-оператор отвечает на типовые вопросы и передаёт сложные кейсы сотруднику.",
                "support",
                "pilot",
                85000,
                "пилот 10 дней",
                1,
            ),
            (
                "Проверка договоров и поиск рисков",
                "Извлекает условия из PDF, отмечает отклонения и формирует резюме для юриста.",
                "docs",
                "ready",
                145000,
                "запуск 21 день",
                0,
            ),
            (
                "Прогноз спроса и оптимизация запасов",
                "Модель прогнозирует продажи по SKU и предлагает объём пополнения для склада.",
                "ops",
                "pilot",
                190000,
                "пилот 30 дней",
                1,
            ),
        ]
        connection.executemany(
            "INSERT INTO projects(seller_id,title,description,category,format,price,timeline,verified,created_at) VALUES(?,?,?,?,?,?,?,?,?)",
            [(seller_id, *project, now) for project in projects],
        )
    connection.commit()
    connection.close()


class ProjectCreate(BaseModel):
    title: str
    description: str
    category: str
    format: str
    price: int = Field(gt=0)
    timeline: str
    seller_name: str = "Новый исполнитель"


class ApplicationCreate(BaseModel):
    contact_name: str
    contact_email: str
    message: str = Field(min_length=2)


@router.get("/categories")
def categories():
    return [
        {"id": "ai", "name": "AI и автоматизация"},
        {"id": "sales", "name": "Продажи и CRM"},
        {"id": "support", "name": "Поддержка"},
        {"id": "ops", "name": "Операции"},
        {"id": "docs", "name": "Документы"},
    ]


@router.post("/recommendations")
def recommendations():
    return {
        "status": "planned",
        "message": "AI-рекомендации будут доступны после подключения анализа профиля заказчика.",
        "projects": [],
    }


@router.get("/projects")
def list_projects(
    category: str | None = None,
    format: str | None = None,
    verified: bool = False,
    min_price: int = 0,
    max_price: int = Query(10**9),
    search: str | None = None,
    sort: str = "popular",
):
    query = (
        "SELECT p.*,s.name AS seller_name FROM projects p JOIN sellers s ON s.id=p.seller_id "
        "WHERE p.status='published' AND p.price BETWEEN ? AND ?"
    )
    args: list = [min_price, max_price]
    if category and category != "all":
        query += " AND p.category=?"
        args.append(category)
    if format:
        query += " AND p.format=?"
        args.append(format)
    if verified:
        query += " AND p.verified=1"
    if search:
        query += " AND (p.title LIKE ? OR p.description LIKE ?)"
        args += [f"%{search}%", f"%{search}%"]
    query += " ORDER BY p.price ASC" if sort == "price" else " ORDER BY p.created_at DESC"
    connection = db()
    rows = [dict(row) for row in connection.execute(query, args).fetchall()]
    connection.close()
    return rows


@router.get("/projects/{project_id}")
def get_project(project_id: int):
    connection = db()
    row = connection.execute(
        "SELECT p.*,s.name AS seller_name,s.verified AS seller_verified FROM projects p "
        "JOIN sellers s ON s.id=p.seller_id WHERE p.id=?",
        (project_id,),
    ).fetchone()
    connection.close()
    if not row:
        raise HTTPException(404, "Проект не найден")
    return dict(row)


@router.post("/projects")
def create_project(payload: ProjectCreate):
    connection = db()
    seller = connection.execute("INSERT INTO sellers(name) VALUES(?)", (payload.seller_name,))
    seller_id = seller.lastrowid
    cursor = connection.execute(
        "INSERT INTO projects(seller_id,title,description,category,format,price,timeline,created_at) VALUES(?,?,?,?,?,?,?,?)",
        (
            seller_id,
            payload.title,
            payload.description,
            payload.category,
            payload.format,
            payload.price,
            payload.timeline,
            datetime.utcnow().isoformat(),
        ),
    )
    connection.commit()
    project_id = cursor.lastrowid
    connection.close()
    return get_project(project_id)


@router.post("/projects/{project_id}/applications")
def apply_to_project(project_id: int, payload: ApplicationCreate):
    connection = db()
    exists = connection.execute(
        "SELECT 1 FROM projects WHERE id=? AND status='published'",
        (project_id,),
    ).fetchone()
    if not exists:
        connection.close()
        raise HTTPException(404, "Проект не найден")
    connection.execute(
        "INSERT INTO applications(project_id,contact_name,contact_email,message,created_at) VALUES(?,?,?,?,?)",
        (
            project_id,
            payload.contact_name,
            payload.contact_email,
            payload.message,
            datetime.utcnow().isoformat(),
        ),
    )
    connection.commit()
    connection.close()
    return {"status": "new"}