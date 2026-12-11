# Маршрут ИИ — Enterprise B2B SaaS (прототип)

Коммерческий прототип платформы внедрения ИИ: публичный сайт + рабочее пространство.

## Запуск

1. Откройте **`index.html`** — главная (лендинг).
2. **`login.html`** → демо-кабинет **`app/overview.html`**.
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