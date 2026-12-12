import { createHash } from "node:crypto";
import { getRedis } from "./redis.js";

const KEY_PREFIX = "diagnose:v1:";
const TTL_SEC = Number(process.env.DIAGNOSE_CACHE_TTL_SEC) || 3600;

function cacheKey(problem) {
  const normalized = problem.trim().toLowerCase();
  const hash = createHash("sha256").update(normalized).digest("hex");
  return `${KEY_PREFIX}${hash}`;
}

export async function getCachedDiagnosis(problem) {
  const redis = await getRedis();
  if (!redis) return null;

  try {
    const raw = await redis.get(cacheKey(problem));
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    return data;
  } catch (err) {
    console.warn("[diagnose-cache] read:", err.message);
    return null;
  }
}

export async function setCachedDiagnosis(problem, result) {
  const redis = await getRedis();
  if (!redis) return;

  try {
    await redis.setEx(cacheKey(problem), TTL_SEC, JSON.stringify(result));
  } catch (err) {
    console.warn("[diagnose-cache] write:", err.message);
  }
}