import { api } from "./api.js";

const CURRENCY = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

/** Демо-исполнители для лендинга (публичного API списка нет). */
export const HERO_DEMO_EXECUTORS = [
  {
    id: "sever",
    name: "Студия «Север»",
    rating: 4.8,
    pilots: 4,
    avgWeeks: 7,
    industries: ["Торговля", "Услуги", "Производство"],
    focus: "Чат-боты, GigaChat, CRM",
    keywords: ["чат", "бот", "поддерж", "crm", "gigachat", "магазин"],
  },
  {
    id: "volkov",
    name: "М. Волков + А. Козлов",
    rating: 4.6,
    pilots: 1,
    avgWeeks: 5,
    industries: ["E-commerce", "Ритейл"],
    focus: "Лиды, мессенджеры, интеграции",
    keywords: ["лид", "мессендж", "whatsapp", "telegram", "воронк", "crm"],
  },
  {
    id: "impeco",
    name: "Impeco AI Lab",
    rating: 4.5,
    pilots: 6,
    avgWeeks: 6,
    industries: ["Производство", "Логистика"],
    focus: "Документы, склад, прогноз спроса",
    keywords: ["склад", "документ", "договор", "логист", "прогноз", "запас"],
  },
  {
    id: "orlova",
    name: "Елена Орлова",
    rating: 4.7,
    pilots: 5,
    avgWeeks: 4,
    industries: ["Инжиниринг", "Строительство"],
    focus: "Сметы, КП, проверка нормативов",
    keywords: ["смет", "кп", "расчёт", "расчет", "прораб", "нормати"],
  },
  {
    id: "ilin",
    name: "Павел Ильин",
    rating: 4.4,
    pilots: 3,
    avgWeeks: 5,
    industries: ["Услуги", "B2B"],
    focus: "Договоры, согласования, база знаний",
    keywords: ["договор", "документ", "юрист", "согласован", "поддерж", "faq"],
  },
];

const FALLBACK_SOLUTIONS = [
  {
    id: "lead-qualify",
    name: "ИИ-квалификация лидов из мессенджеров",
    description: "Маршрутизация обращений в CRM, теги и приоритеты для менеджеров.",
    category: "Продажи",
    integrations: "WhatsApp, Telegram, Битрикс24",
    price: 52000,
    launch: "7 рабочих дней",
    published: true,
    rating: 4.7,
    keywords: ["лид", "мессендж", "crm", "воронк", "квалификац"],
  },
  {
    id: "estimate-copilot",
    name: "ИИ-помощник по сметам и КП",
    description: "Шаблоны позиций, проверка нормативов, черновик коммерческого предложения.",
    category: "Инжиниринг",
    integrations: "1С, Excel",
    price: 68000,
    launch: "10 рабочих дней",
    published: true,
    rating: 4.5,
    keywords: ["смет", "коммерческ", "кп", "расчёт", "прораб"],
  },
  {
    id: "support-l1",
    name: "ИИ-ассистент L1 с базой знаний",
    description: "Ответы по регламентам и FAQ, эскалация сложных диалогов оператору.",
    category: "Поддержка клиентов",
    integrations: "Омниканал, Helpdesk",
    price: 48000,
    launch: "6 рабочих дней",
    published: true,
    rating: 4.8,
    keywords: ["поддерж", "чат", "l1", "обращен", "faq", "rag"],
  },
  {
    id: "store-bot",
    name: "ИИ-ассистент для интернет-магазина",
    description: "Отвечает на вопросы о заказах и доставке, сложные обращения передаёт менеджеру.",
    category: "Поддержка клиентов",
    integrations: "Telegram, Битрикс24",
    price: 45000,
    launch: "5 рабочих дней",
    published: true,
    rating: 4.6,
    keywords: ["магазин", "заказ", "доставк", "чат", "бот"],
  },
  {
    id: "doc-flow",
    name: "Маршрутизация договоров (IDP)",
    description: "Извлечение полей из договоров и согласование с юристами по workflow.",
    category: "Юридический блок",
    integrations: "ECM, ЭДО",
    price: 89000,
    launch: "14 рабочих дней",
    published: true,
    rating: 4.4,
    keywords: ["договор", "юрист", "документ", "согласован", "idp"],
  },
];

const TOP_SOLUTIONS = 3;
const TOP_EXECUTORS = 3;

function tokenize(text) {
  return (text ?? "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2);
}

function buildCorpus(context) {
  const blob = [
    context.problem,
    context.problemFraming,
    context.losses,
    context.blindSpots,
    context.solution,
    context.solutionDetail,
    context.effect,
  ]
    .filter(Boolean)
    .join(" ");
  return [...new Set(tokenize(blob))];
}

function tokensInBlob(blob, tokens) {
  const lower = blob.toLowerCase();
  return tokens.filter((token) => lower.includes(token));
}

function rawSolutionScore(item, tokens) {
  const blob = `${item.name} ${item.description} ${item.category} ${(item.keywords ?? []).join(" ")}`.toLowerCase();
  let hits = 0;
  for (const token of tokens) {
    if (blob.includes(token)) hits += 1;
  }
  let score = hits * 14;
  for (const token of tokens) {
    if (item.name.toLowerCase().includes(token)) score += 8;
  }
  if (item.published === false) score -= 200;
  return score;
}

function rawExecutorScore(item, tokens) {
  const blob = `${item.name} ${item.focus} ${item.industries.join(" ")} ${(item.keywords ?? []).join(" ")}`.toLowerCase();
  let hits = 0;
  for (const token of tokens) {
    if (blob.includes(token)) hits += 1;
  }
  return hits * 16 + item.rating * 4;
}

function buildSolutionMatchReason(item, tokens, context) {
  const blob = `${item.name} ${item.description} ${item.category} ${(item.keywords ?? []).join(" ")}`;
  const signals = tokensInBlob(blob, tokens).slice(0, 5);
  const platformSolution = (context.solution ?? "").toLowerCase();
  const aligns =
    platformSolution.length > 8 &&
    (item.name.toLowerCase().includes(platformSolution.slice(0, 12)) ||
      platformSolution.includes(item.name.toLowerCase().slice(0, 12)));

  const parts = [];
  if (signals.length) {
    parts.push(`в карточке совпали признаки из диагностики (${signals.join(", ")})`);
  }
  if (aligns) {
    parts.push("направление совпадает с предложенным ИИ-решением в маршруте");
  }
  parts.push(`категория «${item.category}»`);
  parts.push(`рейтинг ${item.rating ?? "—"} в каталоге`);

  return {
    matchReason:
      parts.length > 0
        ? `Почему в топ‑3: ${parts.join("; ")}.`
        : "Почему в топ‑3: высокий рейтинг и близость к типовым сценариям пилота.",
    matchSignals: signals,
  };
}

function buildExecutorMatchReason(item, tokens, context) {
  const blob = `${item.name} ${item.focus} ${item.industries.join(" ")} ${(item.keywords ?? []).join(" ")}`;
  const signals = tokensInBlob(blob, tokens).slice(0, 5);
  const parts = [];
  if (signals.length) {
    parts.push(`профиль пересекается с задачей (${signals.join(", ")})`);
  }
  parts.push(`фокус: ${item.focus}`);
  parts.push(`${item.pilots} завершённых пилот(ов), срок ~${item.avgWeeks} нед.`);
  if (context.effect) {
    parts.push("учтён заявленный эффект из маршрута при скоринге");
  }

  return {
    matchReason: `Почему рекомендуем: ${parts.join("; ")}.`,
    matchSignals: signals,
  };
}

function attachMatchPercents(items, rawScores, metaFn, tokens, context) {
  const max = Math.max(...rawScores, 1);
  return items.map((item, index) => {
    const ratio = rawScores[index] / max;
    const tapered = ratio - index * 0.04;
    const matchPercent = Math.min(97, Math.max(54, Math.round(56 + tapered * 40)));
    const meta = metaFn(item, tokens, context);
    return { ...item, matchPercent, ...meta };
  });
}

function rankSolutions(solutions, corpusTokens, context) {
  const scored = solutions.map((item) => ({
    item,
    raw: rawSolutionScore(item, corpusTokens),
  }));
  scored.sort((a, b) => b.raw - a.raw || a.item.price - b.item.price);
  const top = scored.slice(0, TOP_SOLUTIONS);
  return attachMatchPercents(
    top.map((entry) => entry.item),
    top.map((entry) => entry.raw),
    buildSolutionMatchReason,
    corpusTokens,
    context,
  );
}

function rankExecutors(executors, corpusTokens, context, limit = TOP_EXECUTORS) {
  const scored = executors.map((item) => ({
    item,
    raw: rawExecutorScore(item, corpusTokens),
  }));
  scored.sort((a, b) => b.raw - a.raw);
  const top = scored.slice(0, limit);
  return attachMatchPercents(
    top.map((entry) => entry.item),
    top.map((entry) => entry.raw),
    buildExecutorMatchReason,
    corpusTokens,
    context,
  );
}

function dedupeSolutions(list) {
  const byId = new Map();
  for (const item of list) {
    if (!item?.id) continue;
    byId.set(item.id, { ...byId.get(item.id), ...item });
  }
  return [...byId.values()];
}

function buildMatchSummary(corpusTokens, catalogSize, solutions, executors) {
  return {
    tokenCount: corpusTokens.length,
    catalogSolutions: catalogSize,
    catalogExecutors: HERO_DEMO_EXECUTORS.length,
    topSolutionPercent: solutions[0]?.matchPercent ?? 0,
    topExecutorPercent: executors[0]?.matchPercent ?? 0,
    rationale:
      `Проанализировали ${corpusTokens.length} смысловых признаков из диагностики ` +
      `(формулировка проблемы, что теряем, слепые зоны, решение и эффект). ` +
      `В выборке каталога — ${catalogSize} решений; показаны 3 с наибольшим скорингом близости к вашему маршруту ` +
      `(лучший метч по решению — ${solutions[0]?.matchPercent ?? "—"}%, по исполнителю — ${executors[0]?.matchPercent ?? "—"}%).`,
  };
}

function readySolutionFor(executor, tokens) {
  let best = null;
  let bestScore = 0;
  const executorBlob = `${executor.focus} ${(executor.keywords ?? []).join(" ")}`.toLowerCase();
  for (const solution of FALLBACK_SOLUTIONS) {
    const card = `${solution.name} ${solution.description} ${(solution.keywords ?? []).join(" ")}`.toLowerCase();
    let problemHits = 0;
    for (const token of tokens) {
      if (card.includes(token)) problemHits += 1;
    }
    if (!problemHits) continue;
    let score = problemHits * 2;
    for (const key of solution.keywords ?? []) {
      if (executorBlob.includes(key)) score += 3;
    }
    if (score > bestScore) {
      bestScore = score;
      best = solution;
    }
  }
  if (!best || bestScore < 5) return null;
  return best.name;
}

/** Топ специалистов под формулировку проблемы и предложенное решение. */
export function matchTopExecutors(context, limit = 5) {
  const corpus = buildCorpus(context);
  return rankExecutors(HERO_DEMO_EXECUTORS, corpus, context, limit).map((item) => ({
    ...item,
    readyTitle: readySolutionFor(item, corpus),
  }));
}

export function formatSolutionPrice(value) {
  return CURRENCY.format(value);
}

/**
 * @param {{
 *   problem?: string;
 *   problemFraming?: string;
 *   losses?: string;
 *   blindSpots?: string;
 *   solution?: string;
 *   effect?: string;
 * }} context
 */
export async function fetchHeroMatches(context) {
  let fromApi = [];
  try {
    fromApi = await api("/api/catalog/solutions");
  } catch {
    fromApi = [];
  }

  const corpus = buildCorpus(context);
  const merged = dedupeSolutions([
    ...fromApi.filter((s) => s.published !== false),
    ...FALLBACK_SOLUTIONS,
  ]);

  const solutions = rankSolutions(merged, corpus, context);
  const executors = rankExecutors(HERO_DEMO_EXECUTORS, corpus, context);

  return {
    summary: buildMatchSummary(corpus, merged.length, solutions, executors),
    solutions,
    executors,
  };
}