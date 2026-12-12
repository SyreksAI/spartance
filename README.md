# Маршрут ИИ — Enterprise B2B SaaS (прототип)

Коммерческий прототип платформы внедрения ИИ: публичный сайт + рабочее пространство.

## Запуск

**Главная (React + Vite):**

```bash
npm install
cp .env.example .env   # вставьте GIGACHAT_AUTH_KEY из developers.sber.ru
npm run dev            # API :8787 + Vite :5173
```

Бэкенд: `POST /api/diagnose` с телом `{ "problem": "..." }` → GigaChat (`OAuth` + `POST /v1/chat/completions`). Ключ только в `.env`, не в репозитории.

Проверка: `curl http://127.0.0.1:8787/api/health`

Если `npm run dev` сразу падает — порт **8787** занят старым `node server/index.js`. Закройте тот терминал или завершите процесс Node на 8787. (Контейнер Docker API **не** слушает 8787 на хосте — с Docker конфликта нет.)

## Docker

Нужен файл `.env` с `GIGACHAT_AUTH_KEY` (см. `.env.example`).

На Windows Docker Desktop часто **не собирает проект в папке с кириллицей** в пути. Используйте обёртку — она зеркалит проект в `C:\marshrut-ii` и поднимает compose:

```bash
npm run docker:up
```

Откройте **http://127.0.0.1:8090** — nginx отдаёт фронт и проксирует `/api` на сервис `api`. Порт: `WEB_PORT` (по умолчанию **8090**).

На многих машинах **localhost:8080** занят WSL/другим проектом (Elara): браузер идёт на IPv6 `::1` и показывает чужой сайт. Используйте **127.0.0.1:8090** или остановите сервис на 8080 в WSL.

Остановка: `npm run docker:down`

Прямой `docker compose up` из ASCII-пути (без кириллицы) тоже работает.

Сборка: `npm run build` → папка `dist/`. Просмотр сборки: `npm run preview`.

После `npm run dev` откройте в браузере **http://localhost:5173/**  
Не открывайте `index.html` двойным щелчком (`file://`) — hero на React не загрузится.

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
js/ui.js       stepper, sidebar, view toggle
app/           SaaS workspace
docs/STYLE-GUIDE.md
style-reference/   галерея компонентов
```

Все числа и кейсы — **демо**, помечены в интерфейсе.

## Хакатон-кейс

Сохранена логика воронки: диагностика → ТЗ/расчёт → тандем/песочница/эскроу → KPI. См. `how-it-works.html`.