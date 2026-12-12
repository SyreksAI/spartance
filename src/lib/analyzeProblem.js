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

function offlineTzMarkdown({ problem, solution, effect, pilot }) {
  return `# Техническое задание: пилот внедрения ИИ

## 1. Общая информация
- **Бизнес-контекст:** ${problem}
- **Ключевые бизнес-цели (KPI):** подтвердить на Discovery
- **Роли:** заказчик, владелец процесса, исполнитель пилота

## 2. Функциональные требования
### ИИ-сценарий
- **User Story:** Как владелец процесса, я хочу внедрить «${solution}», чтобы получить измеримый эффект.
- **Критерии приёмки:** Дано пилот в песочнице, Когда истёк срок, Тогда KPI зафиксированы в отчёте.

## 5. Предварительная оценка
| Этап | Задачи | Длительность | Команда | Бюджет (руб.) |
|---|---|---|---|---|
| Пилот | ${pilot} | см. пилот | Тандем | уточнить |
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
  return attachDiagnosisInsights(withTzDraft(base), trimmed);
}