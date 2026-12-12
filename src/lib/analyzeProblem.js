import { attachDiagnosisInsights } from "./diagnosisInsights.js";

const scenarios = [
  {
    match: (t) => /лид|мессендж|whatsapp|telegram|воронк/.test(t),
    build: (raw) => ({
      problem: raw,
      solution: "ИИ-квалификация и маршрутизация лидов из мессенджеров в CRM",
      effect: "−15–25% потерянных обращений · быстрее ответ в рабочие часы",
      pilot: "14 дней · 2 канала · KPI: время первого ответа и конверсия в заявку",
    }),
  },
  {
    match: (t) => /смет|коммерческ|кп\b|прораб|расчёт|расчет|считаем/.test(t),
    build: (raw) => ({
      problem: raw,
      solution: "ИИ-помощник по сметам: шаблоны, проверка нормативов и черновик КП",
      effect: "−35–50% времени на типовые сметы · меньше ошибок в позициях",
      pilot: "21 день · 40 смет · KPI: время подготовки и доля правок инженера",
    }),
  },
  {
    match: (t) => /поддерж|чат|l1|обращен|клиент/.test(t),
    build: (raw) => ({
      problem: raw,
      solution: "ИИ-ассистент L1 с RAG по регламентам и FAQ",
      effect: "−22–28% нагрузки · ориентир экономии 1,1–1,3 млн ₽/год",
      pilot: "14 дней · 200 диалогов · KPI: доля автоответов без эскалации",
    }),
  },
  {
    match: (t) => /склад|запас|логист|отгруз/.test(t),
    build: (raw) => ({
      problem: raw,
      solution: "Прогноз спроса и ИИ-подсказки по пополнению запасов",
      effect: "−12–18% излишков · сокращение out-of-stock на 8–15%",
      pilot: "21 день · 3 SKU-категории · KPI: точность прогноза ≥ 85%",
    }),
  },
  {
    match: (t) => /документ|договор|юрист|согласован/.test(t),
    build: (raw) => ({
      problem: raw,
      solution: "Извлечение полей и маршрутизация договоров (IDP + workflow)",
      effect: "−30–40% времени юристов на типовые проверки",
      pilot: "14 дней · 150 документов · KPI: доля авторазбора без ошибок",
    }),
  },
];

function offlineTzMarkdown({ problem, solution, solutionDetail, problemFraming, losses, blindSpots, effect, pilot }) {
  const framing = problemFraming || problem;
  const detail = solutionDetail || solution;
  return `# Техническое задание: ${solution}

## 0. Диагностика и аналитика
- **Формулировка для ЛПР:** ${framing}
- **Исходная проблема:** ${problem}
- **Что теряем:** ${losses || "Потери времени и качества — зафиксировать базовые метрики на старте."}
- **Слепые зоны:** ${blindSpots || "Скрытые издержки ручных передач между системами."}
- **Решение:** ${solution}
- **Как работает:** ${detail}

## 1. Общая информация
- **Бизнес-контекст:** ${problem}
- **KPI пилота:** время цикла, качество, нагрузка на команду, экономический эффект

## 2. Функциональные требования
### ИИ-сценарий
- **User Story:** Как владелец процесса, я хочу внедрить «${solution}», чтобы получить измеримый эффект.
- **Критерии приёмки:** Дано пилот в песочнице, Когда истёк срок, Тогда KPI зафиксированы в отчёте.

## 5. План и оценка
- **Пилот:** ${pilot}
| Этап | Задачи | Длительность | Команда | Бюджет (руб.) |
|---|---|---|---|---|
| Discovery | KPI, данные | 1 нед. | Аналитик | 180 000 – 320 000 |
| Пилот | Сценарий ИИ | 2–4 нед. | Тандем | 450 000 – 1 200 000 |
**Итого:** ориентир эффекта — ${effect}`;
}

function withTzDraft(base) {
  return {
    ...base,
    tzSummary: `${base.effect} · бюджет пилота уточняется на согласовании ТЗ`,
    tzMarkdown: offlineTzMarkdown(base),
  };
}

export function analyzeProblem(text) {
  const trimmed = text.trim();
  const t = trimmed.toLowerCase();
  const scenario = scenarios.find((s) => s.match(t));
  const base = scenario
    ? scenario.build(trimmed)
    : {
        problem: trimmed,
        solution: "Пилотный сценарий автоматизации с ИИ под ваш процесс (уточнение на шаге 2)",
        effect: "Ориентир эффекта после уточнения данных · демо-оценка",
        pilot: "14 дней · согласованный KPI · масштаб по результатам пилота",
      };
  const enriched = attachDiagnosisInsights(withTzDraft(base), trimmed);
  return {
    ...enriched,
    tzMarkdown: offlineTzMarkdown({
      problem: enriched.problem,
      solution: enriched.solution,
      solutionDetail: enriched.solutionDetail,
      problemFraming: enriched.problemFraming,
      losses: enriched.losses,
      blindSpots: enriched.blindSpots,
      effect: enriched.effect,
      pilot: enriched.pilot,
    }),
    tzSummary: enriched.tzSummary || `${enriched.losses} ${enriched.effect}`,
  };
}