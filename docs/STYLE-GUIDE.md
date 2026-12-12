# Маршрут ИИ — Enterprise B2B SaaS Design System

Самостоятельная система в духе Linear / Stripe / Vercel: нейтральная светлая база, один акцент, функциональная плотность, без декоративного «AI-хайпа».

## Архитектура продукта

| Зона | Путь | Назначение |
|------|------|------------|
| Публичный сайт | `index.html`, `product.html`, `catalog.html`, `how-it-works.html`, `security.html`, `login.html` | Ценность, доверие, вход |
| Рабочее пространство | `app/*.html` | Операционный SaaS для ЛПР и команд внедрения |
| Design system | `css/design-system.css`, `style-reference/index.html` | Токены и компоненты |

Демонстрационные данные помечены классом `.demo-label` или текстом «демо».

## Цвет

| Token | Hex | Использование |
|-------|-----|----------------|
| Background | `#F7F8FA` | Страница |
| Surface | `#FFFFFF` | Карточки, header, sidebar |
| Text | `#111827` | Заголовки, ключевые значения |
| Secondary | `#667085` | Body |
| Muted | `#98A2B3` | Подписи, метки |
| Border | `#E4E7EC` | 1px разделители |
| Accent | `#2563EB` | Primary actions, active nav |
| Success | `#15803D` | KPI выполнен, эскроу подтверждён |
| Warning | `#B45309` | Ожидание согласования |
| Error | `#DC2626` | Ошибки валидации |

## Типографика — Inter

| Уровень | Размер | Weight |
|---------|--------|--------|
| Landing H1 | 44–52px | 600 |
| App page title | 28–32px | 600 |
| Section | 20–24px | 600 |
| Component title | 15–18px | 600 |
| Body | 14–16px | 400–500 |
| Caption | 12–13px | 500 |

Метрики: `font-weight: 600`, `tabular-nums`.

## Компоненты

Скругление 6–8px, кнопки 40px, поля 44px, иконки 16–20px, тени минимальны.

Реализовано в `css/design-system.css`: Button, Input, Select, Status, Metric, Tabs, DataTable, Stepper, Progress, Breadcrumb, Card, Skeleton, Empty.

Shell: `css/workspace.css` — Sidebar (232px), Header (56px), breadcrumbs, KPI row.

## Ключевые сценарии UI

1. **Главная** — ценность слева, фрагмент реального workspace справа (не иллюстрация).
2. **AI-диагностика** — stepper + формы; справа аналитический документ (не «чат-игрушка»).
3. **Каталог** — таблица, фильтры, сравнение, запуск пилота.
4. **Пилоты** — этапы, ответственные, KPI, эскроу, история.

## UX

- Интерактив: мобильная навигация, меню задач и переключение вида каталога в React (`src/pages/app/`).
- Состояния: hover/focus/disabled в CSS, `:focus-visible`.
- Логин ведёт в демо-кабинет (явно указано на форме).

## Файлы

- `css/design-system.css` — ядро
- `css/marketing.css` — публичный сайт
- `css/workspace.css` — приложение