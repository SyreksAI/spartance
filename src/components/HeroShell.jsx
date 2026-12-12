import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { analyzeProblem } from "../lib/analyzeProblem.js";
import { attachDiagnosisInsights } from "../lib/diagnosisInsights.js";
import { ensureSessionSynced } from "../lib/platformAuth.js";
import { diagnoseViaApi } from "../lib/diagnoseApi.js";
import HeroMatchResults from "./HeroMatchResults.jsx";
import HeroFollowUpSheet from "./HeroFollowUpSheet.jsx";
import HeroRefineChat from "./HeroRefineChat.jsx";
import TzDocumentModal from "./TzDocumentModal.jsx";
import ProblemCheckpointTest from "./ProblemCheckpointTest.jsx";
import { ConstellationConnectionsMap } from "./CapabilitiesConstellation.jsx";
import { fetchHeroMatches, matchTopExecutors } from "../lib/heroSolutionMatch.js";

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
  "Теряем лиды в чатах",
  "Долго считаем сметы",
  "Очередь в поддержке",
  "Долгие договоры",
];

export default function HeroShell({ compact = false }) {
  const [problem, setProblem] = useState("");
  const [inputError, setInputError] = useState(false);
  const [preview, setPreview] = useState(() => buildShowcasePreview(QUICK_TESTS[0]));
  const [activeQuick, setActiveQuick] = useState(null);
  const [tzOpen, setTzOpen] = useState(false);
  const [checkpointOpen, setCheckpointOpen] = useState(false);
  const [checkpointProblem, setCheckpointProblem] = useState("");
  const [pageResult, setPageResult] = useState(null);
  const [executorList, setExecutorList] = useState(null);
  const pageResultRef = useRef(null);
  const planetRef = useRef(null);
  const planetBoxRef = useRef(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchResults, setMatchResults] = useState(null);
  const [refineChatOpen, setRefineChatOpen] = useState(false);
  const [followUpOpen, setFollowUpOpen] = useState(false);

  useEffect(() => {
    ensureSessionSynced().catch(() => {});
  }, []);

  useLayoutEffect(() => {
    const planet = planetRef.current;
    if (!planet || compact || pageResult) return;
    planetBoxRef.current = planet.getBoundingClientRect();
  }, [pageResult, compact]);

  useLayoutEffect(() => {
    const planet = planetRef.current;
    const prev = planetBoxRef.current;
    if (!planet || compact || !pageResult || !prev) return undefined;
    planet.style.transition = "none";
    planet.style.transform = "none";
    const next = planet.getBoundingClientRect();
    const dx = prev.left - next.left;
    const dy = prev.top - next.top;
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    planet.style.transform = `translate(${dx}px, ${dy}px)`;
    let inner = 0;
    const frame = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        planet.style.transition = "transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)";
        planet.style.transform = "translate(0, 0)";
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(inner);
    };
  }, [pageResult, compact]);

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

  function openCheckpoint(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      setInputError(true);
      return;
    }
    setInputError(false);
    setCheckpointProblem(trimmed);
    setCheckpointOpen(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    openCheckpoint(problem);
  }

  function handleQuickTest(label) {
    setProblem(label);
    setActiveQuick(label);
    setInputError(false);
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
      <div className={`hero-intake-field${inputError ? " is-error" : ""}`}>
        <input
          className={`hero-intake-input${inputError ? " input-error" : ""}`}
          id="problemInput"
          type="text"
          name="problem"
          placeholder="Опишите вашу проблему.."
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
      </div>
    </form>
  );

  const intake = (
    <div className={compact ? undefined : "hero-intake-block"}>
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
    </div>
  );

  const showPlanet = !compact;
  const revealed = Boolean(pageResult) && showPlanet;

  const resultBlock = pageResult ? (
        <section className="checkpoint-page" ref={pageResultRef} aria-live="polite">
          <h2>Что получилось</h2>
          <div className="checkpoint-test__result">
            <section>
              <h3>Проблема</h3>
              <p>{pageResult.problem}</p>
            </section>
            <section>
              <h3>Решение</h3>
              <p>{pageResult.solution}</p>
            </section>
            <section>
              <h3 className="checkpoint-page__label">
                Пилот
                <span className="checkpoint-page__help">
                  <button type="button" className="checkpoint-page__help-btn" aria-label="Что такое пилот">
                    ?
                  </button>
                  <span className="checkpoint-page__help-tip" role="tooltip">
                    Короткий пробный запуск на одном процессе. Смотрим, есть ли эффект, и только потом решаем, делать ли это на всю компанию.
                  </span>
                </span>
              </h3>
              <p>{pageResult.pilot}</p>
            </section>
          </div>
          <button
            type="button"
            className="btn btn-primary checkpoint-page__cta"
            onClick={() =>
              setExecutorList(
                matchTopExecutors({
                  problem: pageResult.problem,
                  solution: pageResult.solution,
                }),
              )
            }
          >
            Получить исполнителя
          </button>
          {executorList ? (
            <ol className="checkpoint-executors">
              {executorList.map((person, index) => (
                <li key={person.id}>
                  <span className="checkpoint-executors__rank">{index + 1}</span>
                  <div>
                    <strong>{person.name}</strong>
                    <p>{person.focus}</p>
                    <p className="checkpoint-executors__note">
                      {person.readyTitle
                        ? `Готовое решение: ${person.readyTitle}`
                        : "Может решить эту задачу"}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </section>
  ) : null;

  return (
    <>
      <div className={`hero-grid${showPlanet ? " hero-grid--with-planet" : " hero-grid--solo"}${revealed ? " is-revealed" : ""}`}>
        {compact ? intake : (
          <div className="hero-welcome">
            <h1 className="hero-title">У бизнеса есть задачи. У технологий — возможности.</h1>
            {intake}
          </div>
        )}

        {showPlanet ? (
          <div className="hero-planet capabilities-section--elara" ref={planetRef}>
            <ConstellationConnectionsMap />
          </div>
        ) : null}

        {revealed ? resultBlock : null}
      </div>

      {!revealed ? resultBlock : null}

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

      <ProblemCheckpointTest
        open={checkpointOpen}
        problem={checkpointProblem}
        onClose={() => setCheckpointOpen(false)}
        onComplete={(result) => {
          setExecutorList(null);
          setPageResult(result);
        }}
      />
    </>
  );
}
