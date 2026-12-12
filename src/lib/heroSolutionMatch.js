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

function buildCorpus(problem, platformSolution, effect) {
  return [...new Set([
    ...tokenize(problem),
    ...tokenize(platformSolution),
    ...tokenize(effect),
  ])];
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

function attachMatchPercents(items, rawScores) {
  const max = Math.max(...rawScores, 1);
  return items.map((item, index) => {
    const ratio = rawScores[index] / max;
    const tapered = ratio - index * 0.04;
    const matchPercent = Math.min(97, Math.max(54, Math.round(56 + tapered * 40)));
    return { ...item, matchPercent };
  });
}

function rankSolutions(solutions, corpusTokens) {
  const scored = solutions.map((item) => ({
    item,
    raw: rawSolutionScore(item, corpusTokens),
  }));
  scored.sort((a, b) => b.raw - a.raw || a.item.price - b.item.price);
  const top = scored.slice(0, TOP_SOLUTIONS);
  return attachMatchPercents(
    top.map((entry) => entry.item),
    top.map((entry) => entry.raw),
  );
}

function rankExecutors(executors, corpusTokens) {
  const scored = executors.map((item) => ({
    item,
    raw: rawExecutorScore(item, corpusTokens),
  }));
  scored.sort((a, b) => b.raw - a.raw);
  const top = scored.slice(0, TOP_EXECUTORS);
  return attachMatchPercents(
    top.map((entry) => entry.item),
    top.map((entry) => entry.raw),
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

export function formatSolutionPrice(value) {
  return CURRENCY.format(value);
}

export async function fetchHeroMatches({ problem, solution, effect }) {
  let fromApi = [];
  try {
    fromApi = await api("/api/catalog/solutions");
  } catch {
    fromApi = [];
  }

  const corpus = buildCorpus(problem, solution, effect);
  const merged = dedupeSolutions([
    ...fromApi.filter((s) => s.published !== false),
    ...FALLBACK_SOLUTIONS,
  ]);

  return {
    solutions: rankSolutions(merged, corpus),
    executors: rankExecutors(HERO_DEMO_EXECUTORS, corpus),
  };
}