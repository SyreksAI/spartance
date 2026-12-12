# Маршрут ИИ — Enterprise B2B SaaS (прототип)

Коммерческий прототип платформы внедрения ИИ: публичный сайт + рабочее пространство.

## Запуск

Backend marketplace (Python/FastAPI):

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Документация API: `http://localhost:8000/docs`.

**Главная (React + Vite):**

```bash
npm install
cp .env.example .env   # вставьте GIGACHAT_AUTH_KEY из developers.sber.ru
npm run dev            # API :8787 + Vite :5173
```

Бэкенд: `POST /api/diagnose` с телом `{ "problem": "..." }` → GigaChat (`OAuth` + `POST /v1/chat/completions`). Ключ только в `.env`, не в репозитории.

Проверка: `curl http://127.0.0.1:8787/api/health` (поля `gigachat`, `redis`).

**Redis (опционально для `npm run dev`):** кэш и лимит на `POST /api/diagnose`. В Docker Redis поднимается сам; для локального API добавьте в `.env` `REDIS_URL=redis://127.0.0.1:6379` и запустите Redis, например вместе со стеком: `npm run docker:up` (порт **6379** на localhost) или отдельный контейнер Redis. Без `REDIS_URL` API работает без кэша и без лимита.

Если `npm run dev` сразу падает — порт **8787** занят старым `node server/index.js`. Закройте тот терминал или завершите процесс Node на 8787. (Контейнер Docker API **не** слушает 8787 на хосте — с Docker конфликта нет.)

## Docker

Нужен файл `.env` с `GIGACHAT_AUTH_KEY` (см. `.env.example`).

На Windows Docker Desktop часто **не собирает проект в папке с кириллицей** в пути. Используйте обёртку — она зеркалит проект в `C:\marshrut-ii` и поднимает compose:

```bash
npm run docker:up
```

Откройте **http://127.0.0.1:8090** — **nginx** отдаёт фронт и проксирует `/api` на сервис `api`. В compose также **redis** (кэш ответов диагностики и лимит запросов). Порт: `WEB_PORT` (по умолчанию **8090**).

Проверка Redis: `curl http://127.0.0.1:8090/api/health` → поле `"redis":"ok"`.

На многих машинах **localhost:8080** занят WSL/другим проектом (Elara): браузер идёт на IPv6 `::1` и показывает чужой сайт. Используйте **127.0.0.1:8090** или остановите сервис на 8080 в WSL.

Остановка: `npm run docker:down`

Прямой `docker compose up` из ASCII-пути (без кириллицы) тоже работает.

Сборка: `npm run build` → папка `dist/`. Просмотр сборки: `npm run preview`.

После `npm run dev` откройте в браузере **http://localhost:5173/**  
Не открывайте `index.html` двойным щелчком (`file://`) — hero на React не загрузится.

## Backend

В Docker два API за одним nginx (`web` на **8090**):

| Сервис | Стек | Маршруты |
|--------|------|----------|
| `gigachat-api` | Node | `GET /api/health`, `POST /api/diagnose` (GigaChat + Redis-кэш) |
| `backend` | FastAPI + PostgreSQL | `/api/auth`, задачи, пилоты, `/api/docs` |

Также в compose: **redis**, **postgres**. Локально для Vite: diagnose → `:8787`, остальной `/api` → `:8000` (если поднят `backend`).

Альтернативный вход с JWT: `login-api.html` (форма на `js/auth.js`). Основный лендинг-вход — `login.html` (демо-роли в `localStorage`).

1. **http://localhost:5173/** — главная (лендинг).
2. **`login.html`** — выберите роль **заказчик** или **исполнитель**, затем вход/регистрация (демо без проверки пароля):
   - заказчик → **`app/overview.html`**
   - исполнитель → **`executor/`**
3. Ключевые экраны приложения:
   - `app/diagnost.html` — AI-диагностика (stepper + документ)
   - `app/catalog.html` — каталог (таблица, фильтры)
   - `app/pilots.html` — управление пилотом
   - `app/analytics.html` — KPI

## Структура

```
css/           design-system, marketing, workspace
src/pages/     React-страницы лендинга, кабинета заказчика и справочника стилей
app/           HTML-точки входа кабинета заказчика
executor/      React-кабинет продавца
docs/STYLE-GUIDE.md
style-reference/   галерея компонентов
```

Все числа и кейсы — **демо**, помечены в интерфейсе.

## Хакатон-кейс

Сохранена логика воронки: диагностика → ТЗ/расчёт → тандем/песочница/эскроу → KPI. См. `how-it-works.html`.

## Кабинет продавца и PostgreSQL

Кабинет исполнителя (`/executor/`) хранит профиль, навыки, решения, кейсы и заявки
покупателей в PostgreSQL (`seller_workspace`, `backend/schema.sql`). При старте
`backend` в Docker таблицы создаются автоматически и подставляется демо-продавец.

Публичные опубликованные решения: `GET /api/catalog/solutions`. Заявки:
`POST /api/catalog/requests` → вкладка «Заявки покупателей». Старый профиль из
`localStorage` можно импортировать кнопкой в кабинете, пока серверные данные не менялись.

Страницы кабинета заказчика в `app/*.html` монтируют React из `src/pages/app/`.
Справочник UI: `/style-reference/`.

# Админ-панель

После запуска проекта откройте `/admin.html`. Пароль задаётся локально в `.env` через `SPARTA_ADMIN_PASSWORD`; без него вход в админ-панель отключён. Раздел показывает общие показатели и список зарегистрированных аккаунтов из PostgreSQL. Админ-сессия действует два часа и хранится только во вкладке браузера.
