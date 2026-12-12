import { randomUUID } from "node:crypto";
import { parseModelJson } from "./parseModelJson.js";
import { TZ_MARKDOWN_RULES } from "./tzPrompt.js";

const OAUTH_URL = "https://ngw.devices.sberbank.ru:9443/api/v2/oauth";
const API_BASE = (process.env.GIGACHAT_API_URL || "https://api.giga.chat/v1").replace(/\/$/, "");

const SYSTEM_PROMPT = `Ты — Senior Product Manager и системный аналитик платформы внедрения ИИ «Маршрут ИИ» (B2B).
По описанию проблемы заказчика сформируй диагностику и черновик ТЗ на пилот (как в сервисе createTZ).

Ответь ТОЛЬКО валидным JSON (без markdown-обёртки вокруг всего ответа), поля:
{
  "problem":"краткое переформулирование проблемы",
  "problemFraming":"1–2 предложения: чёткая бизнес-формулировка проблемы для ЛПР",
  "losses":"что теряем в деньгах/времени/рисках (конкретно, с ориентирами)",
  "blindSpots":"о чём заказчик часто не догадывается (скрытый изъян процесса)",
  "solution":"одна строка — название предлагаемого ИИ-решения",
  "solutionDetail":"2–4 предложения: как решение работает, что автоматизирует, интеграции и границы пилота",
  "followUpQuestions":["2–4 коротких уточняющих вопроса заказчику, строки массива"],
  "effect":"оценка эффекта с цифрами",
  "pilot":"параметры пилота: срок, объём, KPI",
  "tzSummary":"2–3 предложения: эффект, бюджетный ориентир, критерии пилота"
}

Без поля tzMarkdown. Только компактный JSON на русском.`;

let tokenCache = { accessToken: null, expiresAtMs: 0 };

function authKey() {
  const raw = process.env.GIGACHAT_AUTH_KEY?.trim();
  if (!raw) {
    throw new Error("GIGACHAT_AUTH_KEY is not set");
  }
  return raw.replace(/^Basic\s+/i, "");
}

function scope() {
  return process.env.GIGACHAT_SCOPE?.trim() || "GIGACHAT_API_PERS";
}

function model() {
  return process.env.GIGACHAT_MODEL?.trim() || "GigaChat-2";
}

async function gigachatFetch(url, options = {}) {
  const headers = { Accept: "application/json", ...options.headers };
  const init = { ...options, headers };

  if (process.env.GIGACHAT_TLS_INSECURE === "1" || process.env.GIGACHAT_TLS_INSECURE === "true") {
    const { Agent, fetch: undiciFetch } = await import("undici");
    const dispatcher = new Agent({ connect: { rejectUnauthorized: false } });
    return undiciFetch(url, { ...init, dispatcher });
  }

  return fetch(url, init);
}

function parseExpiresAt(expiresAt) {
  const n = Number(expiresAt);
  if (!Number.isFinite(n)) return Date.now() + 25 * 60 * 1000;
  return n > 1e12 ? n : n * 1000;
}

export async function getAccessToken() {
  const now = Date.now();
  if (tokenCache.accessToken && now < tokenCache.expiresAtMs - 45_000) {
    return tokenCache.accessToken;
  }

  const body = new URLSearchParams({ scope: scope() });
  const res = await gigachatFetch(OAUTH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      RqUID: randomUUID(),
      Authorization: `Basic ${authKey()}`,
    },
    body,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data?.message || data?.error || res.statusText;
    throw new Error(`GigaChat OAuth failed (${res.status}): ${detail}`);
  }

  if (!data.access_token) {
    throw new Error("GigaChat OAuth: no access_token in response");
  }

  tokenCache = {
    accessToken: data.access_token,
    expiresAtMs: parseExpiresAt(data.expires_at),
  };

  return tokenCache.accessToken;
}

const TZ_SYSTEM = `Ты составляешь техническое задание на пилот внедрения ИИ для B2B.
${TZ_MARKDOWN_RULES}
Верни ТОЛЬКО Markdown документа, без JSON и без обёртки \`\`\`.`;

async function chatCompletion(token, messages, maxTokens = 2048) {
  const res = await gigachatFetch(`${API_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      model: model(),
      messages,
      temperature: 0.35,
      max_tokens: maxTokens,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data?.message || data?.error?.message || JSON.stringify(data);
    throw new Error(`GigaChat chat failed (${res.status}): ${detail}`);
  }

  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("GigaChat chat: empty response");
  }
  return content;
}

async function fetchTzMarkdown(token, problemText, summary) {
  try {
    const md = await chatCompletion(
      token,
      [
        { role: "system", content: TZ_SYSTEM },
        {
          role: "user",
          content: `Исходная проблема:\n${problemText}\n\nЧерновик диагностики:\n${JSON.stringify(summary, null, 0)}`,
        },
      ],
      3500
    );
    const cleaned = md.trim().replace(/^```(?:markdown)?\s*/i, "").replace(/\s*```$/i, "").trim();
    return cleaned.length > 80 ? cleaned : "";
  } catch (err) {
    console.warn("[gigachat] TZ markdown fallback:", err.message);
    return "";
  }
}

function fieldToText(value, fallback) {
  if (value == null || value === "") return fallback;
  if (typeof value === "string") return value.trim() || fallback;
  if (typeof value === "object") {
    const parts = Object.entries(value)
      .map(([k, v]) => `${k}: ${v}`)
      .join(" · ");
    return parts || fallback;
  }
  return String(value).trim() || fallback;
}

function defaultTzMarkdown(problem, solution, effect, pilot) {
  return `# Техническое задание: пилот внедрения ИИ

## 1. Общая информация
- **Бизнес-контекст:** ${problem}
- **Ключевые бизнес-цели (KPI):** согласовать на этапе Discovery
- **Целевая аудитория / роли:** заказчик, владелец процесса, команда исполнителя

## 2. Функциональные требования
### Модуль: ИИ-сценарий пилота
- **User Story:** Как владелец процесса, я хочу ${solution}, чтобы зафиксировать измеримый эффект.
- **Критерии приёмки:** Дано пилот в песочнице, Когда завершён срок пилота, Тогда KPI подтверждены отчётом.

## 3. Нефункциональные требования
- Разграничение доступа, журнал действий, хранение данных в контуре пилота.

## 4. Интеграции и технический контур
- Уточняются на Discovery; целевые системы заказчика.

## 5. Предварительная оценка
| Этап | Задачи | Длительность | Команда | Бюджет (руб.) |
|---|---|---|---|---|
| Discovery | Уточнение scope, KPI | 1 нед. | Аналитик | по согласованию |
| Пилот | ${pilot} | см. пилот | Тандем | по согласованию |
**Итого:** ориентир эффекта — ${effect}

## 6. Риски и рекомендации
- Качество данных → аудит выборки до старта.
- Сопротивление пользователей → обучение и пилот на ограниченной группе.
- Переоценка ROI → консервативные KPI на первом цикле.`;
}

function normalizeDiagnosis(raw, fallbackProblem) {
  const problem = fieldToText(raw?.problem, fallbackProblem);
  const solution = fieldToText(raw?.solution, "Пилотный сценарий с ИИ под ваш процесс");
  const effect = fieldToText(raw?.effect, "Ориентир эффекта после уточнения данных");
  const pilot = fieldToText(raw?.pilot, "14 дней · согласованный KPI · масштаб по результатам");
  let tzMarkdown = fieldToText(raw?.tzMarkdown, "");
  if (tzMarkdown.includes("\\n")) {
    tzMarkdown = tzMarkdown.replace(/\\n/g, "\n");
  }
  if (!tzMarkdown || tzMarkdown.length < 80) {
    tzMarkdown = defaultTzMarkdown(problem, solution, effect, pilot);
  }
  const tzSummary =
    fieldToText(
      raw?.tzSummary,
      `${effect} · ${pilot}`
    ) || `${effect} · ${pilot}`;

  const problemFraming = fieldToText(raw?.problemFraming, problem);
  const losses = fieldToText(
    raw?.losses,
    "Потери времени и конверсии до уточнения KPI на Discovery."
  );
  const blindSpots = fieldToText(
    raw?.blindSpots,
    "Часть издержек скрыта в ручных передачах между ролями и не попадает в отчёты."
  );
  const solutionDetail = fieldToText(
    raw?.solutionDetail,
    `${solution} — детали уточняются на пилоте и Discovery.`
  );
  let followUpQuestions = raw?.followUpQuestions;
  if (!Array.isArray(followUpQuestions)) {
    followUpQuestions = [];
  }

  return {
    problem,
    problemFraming,
    losses,
    blindSpots,
    solution,
    solutionDetail,
    followUpQuestions,
    effect,
    pilot,
    tzSummary,
    tzMarkdown,
    source: "gigachat",
  };
}

export async function diagnoseProblem(problemText) {
  const token = await getAccessToken();

  const content = await chatCompletion(
    token,
    [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: problemText },
    ],
    1200
  );

  let parsed;
  try {
    parsed = parseModelJson(content);
  } catch (err) {
    console.warn("[gigachat] JSON parse, using defaults:", err.message);
    parsed = {
      problem: problemText,
      solution: "Пилотный сценарий с ИИ под ваш процесс",
      effect: "Ориентир эффекта после уточнения данных",
      pilot: "14 дней · согласованный KPI",
      tzSummary: "Черновик сформирован; уточните KPI на Discovery.",
    };
  }

  const tzMarkdown = await fetchTzMarkdown(token, problemText, parsed);
  const merged = { ...parsed, tzMarkdown: tzMarkdown || parsed.tzMarkdown };
  return normalizeDiagnosis(merged, problemText);
}

export async function pingGigaChat() {
  await getAccessToken();
  return { ok: true };
}