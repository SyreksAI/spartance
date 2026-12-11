const scenarios = [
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

export function analyzeProblem(text) {
  const trimmed = text.trim();
  const t = trimmed.toLowerCase();
  const scenario = scenarios.find((s) => s.match(t));
  if (scenario) return scenario.build(trimmed);
  return {
    problem: trimmed,
    solution: "Пилотный сценарий автоматизации с ИИ под ваш процесс (уточнение на шаге 2)",
    effect: "Ориентир эффекта после уточнения данных · демо-оценка",
    pilot: "14 дней · согласованный KPI · масштаб по результатам пилота",
  };
}