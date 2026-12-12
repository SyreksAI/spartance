/**
 * Устойчивый разбор JSON из ответов GigaChat (часто с сырыми переносами в строках).
 */
function stripCodeFence(text) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();
}

function pickBalancedObject(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  const end = text.lastIndexOf("}");
  if (end > start) return text.slice(start, end + 1);
  return null;
}

function parseAttempts(raw) {
  const tries = [raw];
  tries.push(raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " "));
  tries.push(raw.replace(/,\s*}/g, "}").replace(/,\s*]/g, "]"));
  return tries;
}

function unescapeJsonString(raw) {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, "\\");
}

function loosePickFields(blob) {
  const fields = {};
  const simpleKeys = ["problem", "solution", "effect", "pilot", "tzSummary"];
  for (const key of simpleKeys) {
    const re = new RegExp(`"${key}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"`, "u");
    const m = blob.match(re);
    if (m) fields[key] = unescapeJsonString(m[1]);
  }

  const tzMatch =
    blob.match(/"tzMarkdown"\s*:\s*"([\s\S]*?)"\s*\}\s*$/u) ||
    blob.match(/"tzMarkdown"\s*:\s*"([\s\S]*?)"\s*,\s*"/u);
  if (tzMatch) fields.tzMarkdown = unescapeJsonString(tzMatch[1]);

  return Object.keys(fields).length ? fields : null;
}

export function parseModelJson(text) {
  const body = stripCodeFence(text);
  const objectStr = pickBalancedObject(body);
  if (!objectStr) {
    throw new Error("Model response is not JSON");
  }

  for (const attempt of parseAttempts(objectStr)) {
    try {
      return JSON.parse(attempt);
    } catch {
      /* next */
    }
  }

  const loose = loosePickFields(objectStr);
  if (loose) return loose;

  throw new Error("Model response JSON could not be parsed");
}