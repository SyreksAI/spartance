import "dotenv/config";
import cors from "cors";
import express from "express";
import { diagnoseProblem, pingGigaChat } from "./gigachat.js";

const app = express();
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
  res.json({ ok: true, gigachat, hasKey });
});

app.post("/api/diagnose", async (req, res) => {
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

    const result = await diagnoseProblem(problem);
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