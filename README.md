# Маршрут ИИ — Enterprise B2B SaaS (прототип)

Коммерческий прототип платформы внедрения ИИ: публичный сайт + рабочее пространство.

## Запуск

**Главная (React + Vite):**

```bash
npm install
npm run dev
```

Сборка: `npm run build` → папка `dist/`. Просмотр сборки: `npm run preview`.

После `npm run dev` откройте в браузере **http://localhost:5173/**  
Не открывайте `index.html` двойным щелчком (`file://`) — hero на React не загрузится.

1. **http://localhost:5173/** — главная (лендинг).
2. **`login.html`** → демо-кабинет заказчика **`app/overview.html`**.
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