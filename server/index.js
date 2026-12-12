import "dotenv/config";
import cors from "cors";
import express from "express";
import { getCachedDiagnosis, setCachedDiagnosis } from "./diagnoseCache.js";
import { diagnoseProblem, pingGigaChat } from "./gigachat.js";
import { pingRedis } from "./redis.js";
import { rateLimitDiagnose } from "./rateLimit.js";

const app = express();
app.set("trust proxy", 1);
const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || "127.0.0.1";

app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return cb(null, true);
      return cb(null, false);
    },
  })
);
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", async (_req, res) => {
  const hasKey = Boolean(process.env.GIGACHAT_AUTH_KEY?.trim());
  let gigachat = "not_configured";
  if (hasKey) {
    try {
      await pingGigaChat();
      gigachat = "ok";
    } catch (e) {
      gigachat = "error";
      console.warn("[health] GigaChat:", e.message);
    }
  }

  let redis = "not_configured";
  if (process.env.REDIS_URL?.trim()) {
    try {
      redis = (await pingRedis()) ? "ok" : "error";
    } catch (e) {
      redis = "error";
      console.warn("[health] Redis:", e.message);
    }
  }

  res.json({ ok: true, gigachat, hasKey, redis });
});

app.post("/api/diagnose", rateLimitDiagnose(), async (req, res) => {
  if (!process.env.GIGACHAT_AUTH_KEY?.trim()) {
    return res.status(503).json({
      error: "gigachat_not_configured",
      message: "Создайте .env из .env.example и укажите GIGACHAT_AUTH_KEY",
    });
  }

  try {
    const problem = String(req.body?.problem ?? "").trim();
    if (!problem) {
      return res.status(400).json({ error: "problem_required" });
    }
    if (problem.length > 500) {
      return res.status(400).json({ error: "problem_too_long" });
    }

    const cached = await getCachedDiagnosis(problem);
    if (cached) {
      return res.json(cached);
    }

    const result = await diagnoseProblem(problem);
    await setCachedDiagnosis(problem, result);
    res.json(result);
  } catch (err) {
    console.error("[/api/diagnose]", err);
    res.status(502).json({
      error: "gigachat_failed",
      message: err instanceof Error ? err.message : "unknown",
    });
  }
});

const server = app.listen(PORT, HOST, () => {
  const hasKey = Boolean(process.env.GIGACHAT_AUTH_KEY?.trim());
  console.log(`API http://${HOST}:${PORT} (GigaChat ${hasKey ? "configured" : "NO KEY — скопируйте .env.example → .env"})`);
});

server.on("error", (err) => {
  if (err && "code" in err && err.code === "EADDRINUSE") {
    console.error(
      `[API] Порт ${PORT} уже занят. Закройте другой процесс (Docker api или старый node server/index.js) или задайте PORT в .env`,
    );
    process.exit(1);
  }
  throw err;
});