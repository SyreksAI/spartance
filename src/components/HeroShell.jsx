import { useEffect, useState } from "react";
import { analyzeProblem } from "../lib/analyzeProblem.js";
import { attachDiagnosisInsights } from "../lib/diagnosisInsights.js";
import { ensureSessionSynced } from "../lib/platformAuth.js";
import { diagnoseViaApi } from "../lib/diagnoseApi.js";
import HeroMatchResults from "./HeroMatchResults.jsx";
import HeroFollowUpSheet from "./HeroFollowUpSheet.jsx";
import HeroRefineChat from "./HeroRefineChat.jsx";
import TzDocumentModal from "./TzDocumentModal.jsx";
import ProblemDiscoverySurvey from "./ProblemDiscoverySurvey.jsx";
import { fetchHeroMatches } from "../lib/heroSolutionMatch.js";
import {
  countAnswered,
  isSurveyCompleted,
  loadSurveyState,
} from "../lib/problemDiscoverySurvey.js";

/** Что платформа предлагает по сути — показываем сразу на лендинге. */
const PLATFORM_OFFER = {
  solution: "Интегрирование ИИ в бизнес",
  effect: "Автоматизация процесса и повышение качества",
  tzSummary: "ТЗ на пилот: внедрение ИИ в процесс с KPI, сроками и оценкой бюджета",
  pilot: "4–6 недель · пилот с измеримыми показателями до масштабирования",
};

const SHOWCASE_PROBLEM_MS = 5500;

function buildShowcasePreview(problem) {
  return {
    ready: false,
    loading: false,
    title: "Рабочее пространство · пример маршрута",
    badge: { text: "Пример", className: "status status-info" },
    progress: "28%",
    stage: "Этап 1 из 4 · так платформа связывает задачу с внедрением ИИ",
    problem,
    solution: PLATFORM_OFFER.solution,
    tzSummary: PLATFORM_OFFER.tzSummary,
    tzMarkdown: "",
    effect: PLATFORM_OFFER.effect,
    pilot: PLATFORM_OFFER.pilot,
  };
}

function PreviewLikeFooter({ tzReady, matchLoading, matchResults, onLike }) {
  if (!tzReady) return null;

  return (
    <div className="preview-like-footer">
      {matchResults ? (
        <p className="preview-like-footer__note text-muted" role="status">
          Подбор с процентом совпадения — ниже под рабочим пространством.
        </p>
      ) : null}
      <button
        type="button"
        className="btn btn-primary preview-like-footer__btn"
        disabled={matchLoading || Boolean(matchResults)}
        onClick={onLike}
      >
        {matchLoading ? "Считаем метч…" : matchResults ? "Варианты показаны" : "Мне нравится это решение"}
      </button>
    </div>
  );
}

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
  const [preview, setPreview] = useState(() => buildShowcasePreview(QUICK_TESTS[0]));
  const [activeQuick, setActiveQuick] = useState(null);
  const [tzOpen, setTzOpen] = useState(false);
  const [surveyOpen, setSurveyOpen] = useState(false);
  const [surveyDone, setSurveyDone] = useState(() => isSurveyCompleted(loadSurveyState()));
  const [surveyInProgress, setSurveyInProgress] = useState(() => {
    const saved = loadSurveyState();
    return countAnswered(saved) > 0 && !isSurveyCompleted(saved);
  });
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchResults, setMatchResults] = useState(null);
  const [refineChatOpen, setRefineChatOpen] = useState(false);
  const [followUpOpen, setFollowUpOpen] = useState(false);

  useEffect(() => {
    ensureSessionSynced().catch(() => {});
  }, []);

  useEffect(() => {
    if (!matchResults || matchLoading) return;
    document.querySelector(".hero-match")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [matchResults, matchLoading]);

  useEffect(() => {
    if (preview.ready || preview.loading) return undefined;

    let index = 0;
    const timer = window.setInterval(() => {
      index = (index + 1) % QUICK_TESTS.length;
      setPreview((current) => {
        if (current.ready || current.loading) return current;
        return { ...current, problem: QUICK_TESTS[index] };
      });
    }, SHOWCASE_PROBLEM_MS);

    return () => window.clearInterval(timer);
  }, [preview.ready, preview.loading]);

  async function runProcess(value, { fromSurvey = false } = {}) {
    if (preview.loading) return;
    const trimmed = value.trim();
    if (!trimmed) {
      setInputError(true);
      return;
    }
    setInputError(false);
    setTzOpen(false);
    setMatchResults(null);
    setMatchLoading(false);
    setFollowUpOpen(false);
    setPreview((p) => ({ ...p, loading: true }));

    let data;
    let fromGiga = false;
    try {
      data = await diagnoseViaApi(trimmed);
      fromGiga = data?.source === "gigachat";
    } catch {
      data = analyzeProblem(trimmed);
    }

    data = attachDiagnosisInsights(data, trimmed);
    applyDiagnosisToPreview(data, { fromSurvey, fromGiga });
  }

  function applyDiagnosisToPreview(data, { fromSurvey = false, fromGiga = false, refined = false } = {}) {
    setPreview({
      ready: true,
      loading: false,
      title: refined
        ? `Рабочее пространство · Уточнение #D-${String(Math.floor(2800 + Math.random() * 200))}`
        : `Рабочее пространство · Диагностика #D-${String(Math.floor(2800 + Math.random() * 200))}`,
      badge: refined
        ? { text: "Уточнено", className: "status status-info" }
        : { text: "В работе", className: "status status-info" },
      progress: refined ? "68%" : "62%",
      stage: refined
        ? "Этап 2 из 4 · уточнение маршрута с ИИ"
        : fromSurvey
          ? fromGiga
            ? "Этап 2 из 4 · по результатам опроса · GigaChat"
            : "Этап 2 из 4 · по результатам опроса (офлайн)"
          : fromGiga
            ? "Этап 2 из 4 · ТЗ и расчёт · GigaChat"
            : "Этап 2 из 4 · черновик (офлайн, API недоступен)",
      problem: data.problem,
      problemFraming: data.problemFraming,
      losses: data.losses,
      blindSpots: data.blindSpots,
      solution: data.solution,
      solutionDetail: data.solutionDetail ?? "",
      followUpQuestions: Array.isArray(data.followUpQuestions) ? data.followUpQuestions : [],
      followUpCompleted: Boolean(data.followUpCompleted),
      tzSummary: data.tzSummary ?? data.effect,
      tzMarkdown: data.tzMarkdown ?? "",
      effect: data.effect,
      pilot: data.pilot,
    });
  }

  function handlePreviewRefined(data) {
    setMatchResults(null);
    setTzOpen(false);
    applyDiagnosisToPreview(data, {
      fromGiga: data.source === "gigachat",
      refined: true,
    });
  }

  function handleFollowUpApplied(data) {
    setMatchResults(null);
    setTzOpen(false);
    applyDiagnosisToPreview(data, {
      fromGiga: data.source === "gigachat",
      refined: true,
    });
  }

  const diagnosisComplete = preview.ready && !preview.loading;
  const tzReady = diagnosisComplete
    && (Boolean(preview.tzMarkdown?.trim()) || Boolean(preview.tzSummary?.trim()));

  async function handleLikeSolution() {
    if (!tzReady || matchLoading || matchResults) return;
    setMatchLoading(true);
    setMatchResults(null);
    try {
      const matches = await fetchHeroMatches({
        problem: preview.problem,
        problemFraming: preview.problemFraming,
        losses: preview.losses,
        blindSpots: preview.blindSpots,
        solution: preview.solution,
        solutionDetail: preview.solutionDetail,
        effect: preview.effect,
      });
      setMatchResults(matches);
      setPreview((current) => ({
        ...current,
        badge: { text: "Подбор", className: "status status-success" },
        progress: "78%",
        stage: "Этап 3 из 4 · каталог решений и исполнителей",
      }));
    } catch {
      setMatchResults({ summary: null, solutions: [], executors: [] });
    } finally {
      setMatchLoading(false);
    }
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

  function refreshSurveyFlags() {
    const saved = loadSurveyState();
    setSurveyDone(isSurveyCompleted(saved));
    setSurveyInProgress(countAnswered(saved) > 0 && !isSurveyCompleted(saved));
  }

  function handleSurveyComplete(derivedProblem) {
    setSurveyDone(true);
    setSurveyInProgress(false);
    setProblem(derivedProblem);
    setActiveQuick(null);
    runProcess(derivedProblem, { fromSurvey: true });
  }

  function handleSurveyClose() {
    setSurveyOpen(false);
    refreshSurveyFlags();
  }

  const discoveryBtnLabel = surveyDone
    ? "Вернуться к опросу"
    : surveyInProgress
      ? "Продолжить опрос"
      : "Я не понимаю свою проблему";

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
      <div className={`hero-intake-field${inputError ? " is-error" : ""}`}>
        <input
          className={`hero-intake-input${inputError ? " input-error" : ""}`}
          id="problemInput"
          type="text"
          name="problem"
          placeholder="Опишите вашу проблему.."
          maxLength={500}
          required
          aria-labelledby={compact ? undefined : "heroIntakeLabel"}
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
      </div>
    </form>
  );

  const intake = (
    <div className={compact ? undefined : "hero-intake-block"}>
      {!compact ? (
        <p className="hero-intake-label" id="heroIntakeLabel">
          Опишите бизнес-задачу — платформа соберёт маршрут внедрения
        </p>
      ) : null}
      {intakeForm}
      {!compact ? <p className="hero-quick-label">Примеры для быстрого старта</p> : null}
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
      {!compact ? (
        <div className="hero-discovery-actions">
          <button
            type="button"
            className="btn btn-secondary hero-discovery-btn"
            disabled={preview.loading}
            onClick={() => setSurveyOpen(true)}
          >
            {discoveryBtnLabel}
          </button>
          {surveyDone ? <span className="hero-discovery-note">Ответы сохранены · можно посмотреть или пройти заново</span> : null}
          {surveyInProgress && !surveyDone ? (
            <span className="hero-discovery-note">Опрос можно закрыть и вернуться позже</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return (
    <>
      <div className="hero-grid">
        {compact ? intake : (
          <div className="hero-welcome">
            <p className="eyebrow hero-eyebrow">Enterprise · внедрение ИИ с измеримым результатом</p>
            <div className="hero-title-glass">
              <h1 className="hero-title">
                От бизнес-задачи до{" "}
                <span className="hero-title-accent">результата внедрения ИИ</span>
              </h1>
            </div>
            <p className="hero-lead">
              Определите потенциал автоматизации, подберите решение и запустите пилот с понятными KPI — без
              лишнего шума на старте.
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
              <div className="preview-toolbar__actions">
                {tzReady ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm preview-chat-trigger"
                    aria-expanded={refineChatOpen}
                    onClick={() => setRefineChatOpen(true)}
                  >
                    <span className="preview-chat-trigger__icon" aria-hidden="true">💬</span>
                    Чат с ИИ
                  </button>
                ) : null}
                <span className={preview.badge.className} id="previewStatusBadge">
                  {preview.badge.text}
                </span>
              </div>
            </div>
            <figcaption className="visually-hidden">Структурированный результат диагностики</figcaption>
            <div className="preview-body">
              <div className="preview-route-head">
                <p className="preview-route-kicker">Маршрут · 4 шага к пилоту</p>
                <div className="progress preview-route-progress">
                  <div className="progress-bar" id="previewProgress" style={{ width: preview.progress }} />
                </div>
                <span className="demo-label preview-route-stage" id="previewStage">
                  {preview.stage}
                </span>
              </div>

              <div className="preview-route-core" aria-label="Задача и ответ платформы">
                <dl className="preview-row preview-row--problem">
                  <dt>Проблема</dt>
                  <dd id="outProblem" className={placeholderClass(preview.problem)}>
                    {preview.problem}
                  </dd>
                </dl>
                {diagnosisComplete && (preview.losses || preview.blindSpots || preview.problemFraming) ? (
                  <div className="preview-analytics" aria-label="Аналитика по задаче">
                    <p className="preview-analytics__kicker">Аналитика</p>
                    {preview.problemFraming ? (
                      <p className="preview-analytics__framing">{preview.problemFraming}</p>
                    ) : null}
                    <ul className="preview-analytics__list">
                      {preview.losses ? (
                        <li>
                          <span className="preview-analytics__label">Что теряем</span>
                          <span className="preview-analytics__value">{preview.losses}</span>
                        </li>
                      ) : null}
                      {preview.blindSpots ? (
                        <li>
                          <span className="preview-analytics__label">Слепые зоны</span>
                          <span className="preview-analytics__value">{preview.blindSpots}</span>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                ) : null}
                <span className="preview-route-arrow" aria-hidden="true">
                  ↓
                </span>
                <dl className="preview-row preview-row--solution">
                  <dt>Решение</dt>
                  <dd id="outSolution" className={placeholderClass(preview.solution)}>
                    <p className="preview-solution-lead">{preview.solution}</p>
                    {preview.solutionDetail ? (
                      <p className="preview-solution-detail">{preview.solutionDetail}</p>
                    ) : null}
                    {diagnosisComplete && preview.followUpQuestions?.length && !preview.followUpCompleted ? (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm preview-followup-btn"
                        onClick={() => setFollowUpOpen(true)}
                      >
                        Ответить на доп. вопросы
                        <span className="preview-followup-btn__hint">необязательно</span>
                      </button>
                    ) : null}
                    {preview.followUpCompleted ? (
                      <p className="preview-followup-done text-muted">Ответы на доп. вопросы учтены.</p>
                    ) : null}
                  </dd>
                </dl>
              </div>

              <div className="preview-route-steps">
                <dl className="preview-row preview-row--step preview-row--tz">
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
                <dl className="preview-row preview-row--step">
                  <dt>Эффект</dt>
                  <dd id="outEffect" className={placeholderClass(preview.effect)}>
                    {preview.effect}
                  </dd>
                </dl>
                <dl className="preview-row preview-row--step">
                  <dt>Пилот</dt>
                  <dd id="outPilot" className={placeholderClass(preview.pilot)}>
                    {preview.pilot}
                  </dd>
                </dl>
              </div>

            </div>
          </figure>
          <PreviewLikeFooter
            tzReady={tzReady}
            matchLoading={matchLoading}
            matchResults={matchResults}
            onLike={handleLikeSolution}
          />
        </div>
      </div>

      {matchLoading || matchResults ? (
        <HeroMatchResults
          loading={matchLoading}
          matches={matchResults}
          routeContext={{
            problem: preview.problem,
            solution: preview.solution,
          }}
        />
      ) : null}

      <TzDocumentModal
        open={tzOpen}
        title="Техническое задание на пилот"
        markdown={preview.tzMarkdown}
        onClose={() => setTzOpen(false)}
      />

      <HeroRefineChat
        open={refineChatOpen}
        preview={preview}
        busy={preview.loading}
        onClose={() => setRefineChatOpen(false)}
        onPreviewUpdated={handlePreviewRefined}
      />

      <HeroFollowUpSheet
        open={followUpOpen}
        preview={preview}
        busy={preview.loading}
        onClose={() => setFollowUpOpen(false)}
        onPreviewUpdated={handleFollowUpApplied}
      />

      {!compact ? (
        <ProblemDiscoverySurvey
          open={surveyOpen}
          onClose={handleSurveyClose}
          onComplete={handleSurveyComplete}
          onReset={() => {
            setSurveyDone(false);
            setSurveyInProgress(false);
          }}
          busy={preview.loading}
        />
      ) : null}
    </>
  );
}
