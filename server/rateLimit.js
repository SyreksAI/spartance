import { getRedis } from "./redis.js";

const WINDOW_SEC = Number(process.env.RATE_LIMIT_WINDOW_SEC) || 60;
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_DIAGNOSE_MAX) || 30;

function clientIp(req) {
  return (
    String(req.headers["x-forwarded-for"] || "")
      .split(",")[0]
      .trim() ||
    req.ip ||
    req.socket?.remoteAddress ||
    "unknown"
  );
}

export function rateLimitDiagnose() {
  return async (req, res, next) => {
    const redis = await getRedis();
    if (!redis) return next();

    const key = `rl:diagnose:${clientIp(req)}`;

    try {
      const count = await redis.incr(key);
      if (count === 1) {
        await redis.expire(key, WINDOW_SEC);
      }
      if (count > MAX_REQUESTS) {
        return res.status(429).json({
          error: "rate_limited",
          message: "Слишком много запросов диагностики. Повторите через минуту.",
        });
      }
      return next();
    } catch (err) {
      console.warn("[rate-limit]", err.message);
      return next();
    }
  };
}