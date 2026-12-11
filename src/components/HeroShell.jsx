import { useState } from "react";
import { analyzeProblem } from "../lib/analyzeProblem.js";

const initialPreview = {
  ready: false,
  loading: false,
  title: "Рабочее пространство · ожидает ввод",
  badge: { text: "Черновик", className: "status" },
  progress: "0%",
  stage: "Этап 1 из 4 · введите проблему и нажмите «Обработать»",
  problem: "—",
  solution: "—",
  effect: "—",
  pilot: "—",
  statusNode: <span className="status">Не обработано</span>,
};

export default function HeroShell() {
  const [problem, setProblem] = useState("");
  const [inputError, setInputError] = useState(false);
  const [preview, setPreview] = useState(initialPreview);

  function handleSubmit(e) {
    e.preventDefault();
    const value = problem.trim();
    if (!value) {
      setInputError(true);
      return;
    }
    setInputError(false);
    setPreview((p) => ({
      ...p,
      loading: true,
      statusNode: <span className="status status-info">Обработка…</span>,
    }));

    window.setTimeout(() => {
      const data = analyzeProblem(value);
      setPreview({
        ready: true,
        loading: false,
        title: `Рабочее пространство · Диагностика #D-${String(Math.floor(2800 + Math.random() * 200))}`,
        badge: { text: "В работе", className: "status status-info" },
        progress: "50%",
        stage: "Этап 2 из 4 · черновик сформирован (демо)",
        problem: data.problem,
        solution: data.solution,
        effect: data.effect,
        pilot: data.pilot,
        statusNode: <span className="status status-warning">Ожидает согласования ТЗ</span>,
      });
    }, 650);
  }

  const placeholderClass = (text) =>
    text === "—" && !preview.ready ? "preview-placeholder" : undefined;

  return (
    <>
      <form
        className={`hero-intake${preview.loading ? " is-loading" : ""}`}
        id="heroIntake"
        autoComplete="off"
        onSubmit={handleSubmit}
      >
        <label className="visually-hidden" htmlFor="problemInput">
          Опишите вашу проблему
        </label>
        <input
          className={`hero-intake-input${inputError ? " input-error" : ""}`}
          id="problemInput"
          type="text"
          name="problem"
          placeholder="Опишите вашу проблему..."
          maxLength={500}
          value={problem}
          onChange={(e) => {
            setProblem(e.target.value);
            if (inputError) setInputError(false);
          }}
        />
        <button type="submit" className="btn btn-primary hero-intake-btn" id="heroProcessBtn">
          Обработать
        </button>
      </form>

      <div className="hero-grid">
        <div>
          <p className="eyebrow">Enterprise · внедрение ИИ с измеримым результатом</p>
          <h1>От бизнес-задачи до результата внедрения ИИ</h1>
          <p className="hero-lead">
            Определите потенциал автоматизации, найдите подходящее решение и запустите пилот с измеримыми
            показателями эффективности.
          </p>
          <div className="hero-cta">
            <a className="btn btn-primary" href="app/diagnost.html">
              Начать диагностику
            </a>
            <a className="btn btn-secondary" href="how-it-works.html">
              Как это работает
            </a>
          </div>
          <ul className="hero-points">
            <li>
              <span className="demo-label">Демо</span> — показатели ниже для иллюстрации интерфейса
            </li>
            <li>Диагностика, подбор решения и пилот в одном рабочем пространстве</li>
            <li>Контроль KPI и статус бюджета до подтверждения результата</li>
          </ul>
        </div>

        <div className="preview-panel-wrap">
          <figure
            className={`preview-panel glass-surface${preview.ready ? " is-ready" : ""}`}
            id="heroPreview"
            aria-label="Результат обработки"
            aria-live="polite"
          >
            <div className="preview-toolbar">
              <span id="previewTitle">{preview.title}</span>
              <span className={preview.badge.className} id="previewStatusBadge">
                {preview.badge.text}
              </span>
            </div>
            <figcaption className="visually-hidden">Структурированный результат диагностики</figcaption>
            <div className="preview-body">
              <div>
                <div className="progress" style={{ marginBottom: "var(--space-2)" }}>
                  <div className="progress-bar" id="previewProgress" style={{ width: preview.progress }} />
                </div>
                <span className="demo-label" id="previewStage">
                  {preview.stage}
                </span>
              </div>
              <dl className="preview-row">
                <dt>Проблема</dt>
                <dd id="outProblem" className={placeholderClass(preview.problem)}>
                  {preview.problem}
                </dd>
              </dl>
              <dl className="preview-row">
                <dt>Решение</dt>
                <dd id="outSolution" className={placeholderClass(preview.solution)}>
                  {preview.solution}
                </dd>
              </dl>
              <dl className="preview-row">
                <dt>Эффект (оценка)</dt>
                <dd id="outEffect" className={placeholderClass(preview.effect)}>
                  {preview.effect}
                </dd>
              </dl>
              <dl className="preview-row">
                <dt>Пилот</dt>
                <dd id="outPilot" className={placeholderClass(preview.pilot)}>
                  {preview.pilot}
                </dd>
              </dl>
              <dl className="preview-row">
                <dt>Статус</dt>
                <dd id="outStatus">{preview.statusNode}</dd>
              </dl>
            </div>
          </figure>
        </div>
      </div>
    </>
  );
}