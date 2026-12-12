import { randomUUID } from "node:crypto";
import { parseModelJson } from "./parseModelJson.js";
import { TZ_MARKDOWN_RULES, buildFallbackTzMarkdown } from "./tzPrompt.js";

const OAUTH_URL = "https://ngw.devices.sberbank.ru:9443/api/v2/oauth";
const API_BASE = (process.env.GIGACHAT_API_URL || "https://api.giga.chat/v1").replace(/\/$/, "");

const SYSTEM_PROMPT = `Ты — Senior Product Manager, бизнес-аналитик и архитектор внедрения ИИ (B2B). Платформа «Маршрут ИИ».

Сначала мысленно (не выводи отдельно) разбери запрос заказчика:
1) Кто страдает и какой процесс/этап «ломается» (не только симптом).
2) Где ручной труд, задержки, ошибки, потери данных между системами.
3) Какие системы логичны в контуре (CRM, 1С, ERP, WMS, helpdesk, мессенджеры, ECM, Excel и т.д.) — называй только если вытекает из текста или типовой отрасли.
4) Какой класс ИИ реально применим: RAG/ассистент, маршрутизация и классификация, IDP/документы, прогноз, копилот для смет/KP, speech/OCR — не «ИИ ради ИИ».
5) Что остаётся за человеком (human-in-the-loop) и что можно автоматизировать на пилоте без риска.

Затем предложи РЕАЛИСТИЧНОЕ решение под этот контекст: конкретный продуктовый сценарий, который можно запустить пилотом за 2–4 недели, а не абстракцию «внедрить ИИ».

Запрещено в solution: «пилотный сценарий», «автоматизация с ИИ под процесс», «уточнить на Discovery» без названия сценария.
solution — узнаваемая формулировка (кто + что делает ИИ + для какого результата).

Ответь ТОЛЬКО валидным JSON (без markdown вокруг всего ответа):
{
  "problem":"1–2 предложения: суть проблемы своими словами, привязка к процессу",
  "problemFraming":"1–2 предложения для ЛПР: боль → бизнес-последствие",
  "losses":"деньги/время/риски с ориентирами (% или диапазоны), привязка к процессу",
  "blindSpots":"скрытая причина потерь, которую заказчик не формулирует",
  "solution":"одна строка — конкретное ИИ-решение (сценарий), не общие слова",
  "solutionDetail":"4–6 предложений: (а) что именно автоматизируем по шагам процесса; (б) откуда данные и куда результат (интеграции); (в) роль сотрудника и контроль качества; (г) границы пилота — что НЕ делаем в первом цикле; (д) 1–2 измеримых KPI пилота",
  "followUpQuestions":["2–4 вопроса только про пробелы, без которых нельзя сузить пилот"],
  "effect":"эффект в цифрах, консервативно",
  "pilot":"срок · объём данных/операций · 2–3 KPI",
  "tzSummary":"4–6 предложений для превью ТЗ: аналитика потерь, суть решения, эффект в цифрах, бюджетный ориентир пилота, срок и критерий go/no-go"
}

Без tzMarkdown. Русский язык.`;

const SOLUTION_ENRICH_PROMPT = `Ты дорабатываешь только блок «решение» для B2B-диагностики ИИ.
По запросу заказчика предложи максимально прикладной сценарий внедрения (пилот 2–4 недели).

Ответь ТОЛЬКО JSON:
{
  "solution":"одна строка — конкретное название ИИ-сценария",
  "solutionDetail":"4–6 предложений: шаги процесса, интеграции, human-in-the-loop, границы пилота, KPI",
  "effect":"цифры, консервативно",
  "pilot":"срок · объём · KPI"
}`;

function isWeakSolutionBlock(parsed) {
  const solution = String(parsed?.solution ?? "").trim();
  const detail = String(parsed?.solutionDetail ?? "").trim();
  if (detail.length >= 180 && solution.length >= 24) return false;
  if (
    /пилотн|под ваш процесс|уточн|автоматизац.*ии|внедрить ии|использовать ии/i.test(
      solution
    )
  ) {
    return true;
  }
  return detail.length < 120 || solution.length < 16;
}

async function enrichSolutionBlock(token, problemText, parsed) {
  try {
    const content = await chatCompletion(
      token,
      [
        { role: "system", content: SOLUTION_ENRICH_PROMPT },
        {
          role: "user",
          content: `Запрос заказчика:\n${problemText}\n\nТекущий черновик:\n${JSON.stringify(
            {
              problem: parsed.problem,
              problemFraming: parsed.problemFraming,
              losses: parsed.losses,
              solution: parsed.solution,
              solutionDetail: parsed.solutionDetail,
            },
            null,
            0
          )}`,
        },
      ],
      1600
    );
    const extra = parseModelJson(content);
    return {
      ...parsed,
      solution: fieldToText(extra.solution, parsed.solution),
      solutionDetail: fieldToText(extra.solutionDetail, parsed.solutionDetail),
      effect: fieldToText(extra.effect, parsed.effect),
      pilot: fieldToText(extra.pilot, parsed.pilot),
    };
  } catch (err) {
    console.warn("[gigachat] solution enrich fallback:", err.message);
    return parsed;
  }
}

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

const TZ_SYSTEM = `Ты — Lead Solution Architect и бизнес-аналитик. Составляешь максимально подробное ТЗ на пилот внедрения ИИ для B2B (документ для ЛПР и команды).
${TZ_MARKDOWN_RULES}
Используй ВСЕ поля диагностики из запроса пользователя. Не сокращай разделы. Верни ТОЛЬКО Markdown, без JSON и без обёртки \`\`\`.`;

const TZ_EXPAND_SYSTEM = `Доработай черновик ТЗ на пилот ИИ: добавь недостающие детали, таблицы KPI, сценарии Gherkin, риски, цифры бюджета.
Сохрани структуру разделов 0–7. Верни ПОЛНЫЙ расширенный Markdown документ (не diff).`;

function diagnosisPayloadForTz(summary) {
  return {
    problem: summary.problem,
    problemFraming: summary.problemFraming,
    losses: summary.losses,
    blindSpots: summary.blindSpots,
    solution: summary.solution,
    solutionDetail: summary.solutionDetail,
    effect: summary.effect,
    pilot: summary.pilot,
    tzSummary: summary.tzSummary,
  };
}

function cleanTzMarkdown(md) {
  return md.trim().replace(/^```(?:markdown)?\s*/i, "").replace(/\s*```$/i, "").trim();
}

function isWeakTzMarkdown(md) {
  const text = cleanTzMarkdown(md || "");
  return text.length < 2000;
}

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
      temperature: 0.28,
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
  const payload = diagnosisPayloadForTz(summary);
  try {
    let md = await chatCompletion(
      token,
      [
        { role: "system", content: TZ_SYSTEM },
        {
          role: "user",
          content: `Исходный запрос заказчика:\n${problemText}\n\nДиагностика (обязательно разверни в ТЗ):\n${JSON.stringify(payload, null, 2)}`,
        },
      ],
      5500
    );
    let cleaned = cleanTzMarkdown(md);
    if (isWeakTzMarkdown(cleaned)) {
      const expanded = await chatCompletion(
        token,
        [
          { role: "system", content: TZ_EXPAND_SYSTEM },
          {
            role: "user",
            content: `Запрос заказчика:\n${problemText}\n\nДиагностика:\n${JSON.stringify(payload, null, 2)}\n\nТекущий черновик ТЗ (расширь):\n${cleaned}`,
          },
        ],
        6000
      );
      const expandedClean = cleanTzMarkdown(expanded);
      if (expandedClean.length > cleaned.length) cleaned = expandedClean;
    }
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

function normalizeDiagnosis(raw, fallbackProblem) {
  const problem = fieldToText(raw?.problem, fallbackProblem);
  const solution = fieldToText(raw?.solution, "Пилотный сценарий с ИИ под ваш процесс");
  const effect = fieldToText(raw?.effect, "Ориентир эффекта после уточнения данных");
  const pilot = fieldToText(raw?.pilot, "14 дней · согласованный KPI · масштаб по результатам");
  let tzMarkdown = fieldToText(raw?.tzMarkdown, "");
  if (tzMarkdown.includes("\\n")) {
    tzMarkdown = tzMarkdown.replace(/\\n/g, "\n");
  }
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

  const fallbackTzInput = {
    problem,
    problemFraming,
    losses,
    blindSpots,
    solution,
    solutionDetail,
    effect,
    pilot,
  };
  if (!tzMarkdown || tzMarkdown.length < 2000) {
    tzMarkdown = buildFallbackTzMarkdown(fallbackTzInput);
  }

  const tzSummary =
    fieldToText(
      raw?.tzSummary,
      `${losses} ${effect} · ${pilot}`
    ) || `${effect} · ${pilot}`;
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
    2600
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

  if (isWeakSolutionBlock(parsed)) {
    parsed = await enrichSolutionBlock(token, problemText, parsed);
  }

  const tzMarkdown = await fetchTzMarkdown(token, problemText, parsed);
  const merged = { ...parsed, tzMarkdown: tzMarkdown || parsed.tzMarkdown };
  return normalizeDiagnosis(merged, problemText);
}

export async function pingGigaChat() {
  await getAccessToken();
  return { ok: true };
}