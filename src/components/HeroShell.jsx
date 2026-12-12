import { useState } from "react";
import { analyzeProblem } from "../lib/analyzeProblem.js";
import { diagnoseViaApi } from "../lib/diagnoseApi.js";
import TzDocumentModal from "./TzDocumentModal.jsx";

const initialPreview = {
  ready: false,
  loading: false,
  title: "Рабочее пространство · ожидает ввод",
  badge: { text: "Черновик", className: "status" },
  progress: "0%",
  stage: "Этап 1 из 4 · введите проблему и нажмите «Обработать»",
  problem: "—",
  solution: "—",
  tzSummary: "—",
  tzMarkdown: "",
  effect: "—",
  pilot: "—",
  statusNode: <span className="status">Не обработано</span>,
};

const QUICK_TESTS = [
  "Теряем лиды в мессенджерах",
  "Долго считаем сметы",
  "Перегруз поддержки в чатах",
  "Юристы тонут в согласовании договоров",
  "Не успеваем пополнять склад",
];

export default function HeroShell({ compact = false }) {
  const [problem, setProblem] = useState("");
  const [inputError, setInputError] = useState(false);
  const [preview, setPreview] = useState(initialPreview);
  const [activeQuick, setActiveQuick] = useState(null);
  const [tzOpen, setTzOpen] = useState(false);

  async function runProcess(value) {
    if (preview.loading) return;
    const trimmed = value.trim();
    if (!trimmed) {
      setInputError(true);
      return;
    }
    setInputError(false);
    setTzOpen(false);
    setPreview((p) => ({
      ...p,
      loading: true,
      statusNode: <span className="status status-info">GigaChat · обработка…</span>,
    }));

    let data;
    let fromGiga = false;
    try {
      data = await diagnoseViaApi(trimmed);
      fromGiga = data?.source === "gigachat";
    } catch {
      data = analyzeProblem(trimmed);
    }

    setPreview({
      ready: true,
      loading: false,
      title: `Рабочее пространство · Диагностика #D-${String(Math.floor(2800 + Math.random() * 200))}`,
      badge: { text: "В работе", className: "status status-info" },
      progress: "62%",
      stage: fromGiga
        ? "Этап 2 из 4 · ТЗ и расчёт · GigaChat"
        : "Этап 2 из 4 · черновик (офлайн, API недоступен)",
      problem: data.problem,
      solution: data.solution,
      tzSummary: data.tzSummary ?? data.effect,
      tzMarkdown: data.tzMarkdown ?? "",
      effect: data.effect,
      pilot: data.pilot,
      statusNode: (
        <span className={`status ${fromGiga ? "status-warning" : "status-info"}`}>
          {fromGiga ? "Ожидает согласования ТЗ" : "Демо-шаблон · проверьте бэкенд"}
        </span>
      ),
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    runProcess(problem);
  }

  function handleQuickTest(label) {
    setProblem(label);
    setActiveQuick(label);
    runProcess(label);
  }

  const placeholderClass = (text) =>
    text === "—" && !preview.ready ? "preview-placeholder" : undefined;

  const intakeForm = (
    <form
      className={`hero-intake hero-intake--column${preview.loading ? " is-loading" : ""}`}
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
        required
        aria-invalid={inputError || undefined}
        value={problem}
          onChange={(e) => {
            setProblem(e.target.value);
            if (inputError) setInputError(false);
            setActiveQuick(null);
          }}
      />
      <button type="submit" className="btn btn-primary hero-intake-btn" id="heroProcessBtn" disabled={preview.loading}>
        Обработать
      </button>
    </form>
  );

  const intake = (
    <div className={compact ? undefined : "hero-intake-block"}>
      {intakeForm}
      <div className="hero-quick" role="group" aria-label="Примеры задач">
        {QUICK_TESTS.map((label) => (
          <button
            key={label}
            type="button"
            className={`hero-quick-chip${activeQuick === label ? " is-active" : ""}`}
            aria-pressed={activeQuick === label}
            disabled={preview.loading}
            onClick={() => handleQuickTest(label)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="hero-grid">
        {compact ? intake : (
          <div>
            <p className="eyebrow">Enterprise · внедрение ИИ с измеримым результатом</p>
            <h1>От бизнес-задачи до результата внедрения ИИ</h1>
            <p className="hero-lead">
              Определите потенциал автоматизации, найдите подходящее решение и запустите пилот с измеримыми
              показателями эффективности.
            </p>
            {intake}
          </div>
        )}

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
              <dl className="preview-row preview-row--tz">
                <dt>ТЗ и расчёт</dt>
                <dd id="outTz" className={placeholderClass(preview.tzSummary)}>
                  <span className="preview-tz-summary">{preview.tzSummary}</span>
                  {preview.ready ? (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm preview-tz-expand"
                      disabled={!preview.tzMarkdown}
                      aria-expanded={tzOpen}
                      aria-haspopup="dialog"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (preview.tzMarkdown) setTzOpen(true);
                      }}
                    >
                      {tzOpen ? "ТЗ открыто" : preview.tzMarkdown ? "Развернуть ТЗ" : "ТЗ формируется…"}
                    </button>
                  ) : null}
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

      <TzDocumentModal
        open={tzOpen}
        title="Техническое задание на пилот"
        markdown={preview.tzMarkdown}
        onClose={() => setTzOpen(false)}
      />
    </>
  );
}
