import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  SURVEY_QUESTIONS,
  buildProblemFromSurveyAnswers,
  clearSurveyAnswers,
  countAnswered,
  getOptionLabel,
  isSurveyCompleted,
  loadSurveyState,
  saveSurveyState,
} from "../lib/problemDiscoverySurvey.js";

export default function ProblemDiscoverySurvey({ open, onClose, onComplete, onReset, busy = false }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const [state, setState] = useState(() => loadSurveyState());
  const [view, setView] = useState("quiz");

  const completed = isSurveyCompleted(state);
  const totalSteps = SURVEY_QUESTIONS.length;
  const activeStep = Math.min(state.step, totalSteps - 1);
  const currentQuestion = SURVEY_QUESTIONS[activeStep];
  const selectedId = currentQuestion ? state.answers[currentQuestion.id] : undefined;

  useEffect(() => {
    if (!open) return undefined;
    const saved = loadSurveyState();
    setState(saved);
    setView(isSurveyCompleted(saved) ? "summary" : "quiz");
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  function persist(next) {
    setState(next);
    saveSurveyState(next);
  }

  function pickOption(optionId) {
    if (!currentQuestion || busy) return;
    const answers = { ...state.answers, [currentQuestion.id]: optionId };
    persist({ ...state, answers });
  }

  function goNext() {
    if (!selectedId || busy) return;
    if (activeStep < totalSteps - 1) {
      persist({ ...state, step: activeStep + 1 });
      return;
    }
    finishSurvey(state.answers);
  }

  function goBack() {
    if (activeStep === 0 || busy) return;
    persist({ ...state, step: activeStep - 1 });
  }

  function finishSurvey(answers) {
    const derivedProblem = buildProblemFromSurveyAnswers(answers);
    const next = {
      ...state,
      answers,
      step: totalSteps - 1,
      completedAt: new Date().toISOString(),
      derivedProblem,
    };
    persist(next);
    setView("summary");
    onComplete?.(derivedProblem);
  }

  function restart() {
    if (busy) return;
    const next = clearSurveyAnswers();
    setState(next);
    setView("quiz");
    onReset?.();
  }

  if (!open) return null;

  const answeredCount = countAnswered(state);

  return createPortal(
    <div className="discovery-survey" data-discovery-survey-open="true">
      <button type="button" className="discovery-survey__backdrop" aria-label="Закрыть опрос" onClick={onClose} />
      <div
        ref={panelRef}
        className="discovery-survey__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="discovery-survey__head">
          <div>
            <p className="discovery-survey__kicker">Короткий опрос · 4 вопроса</p>
            <h2 id={titleId} className="discovery-survey__title">
              {view === "summary" ? "Ваши ответы сохранены" : "Поможем сформулировать задачу"}
            </h2>
          </div>
          <button type="button" className="discovery-survey__close" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </header>

        {view === "quiz" ? (
          <>
            <div className="discovery-survey__progress" aria-hidden="true">
              {SURVEY_QUESTIONS.map((q, index) => (
                <span
                  key={q.id}
                  className={`discovery-survey__dot${index <= activeStep ? " is-active" : ""}${
                    state.answers[q.id] ? " is-done" : ""
                  }`}
                />
              ))}
            </div>
            <p className="discovery-survey__step">
              Шаг {activeStep + 1} из {totalSteps}
            </p>
            <p className="discovery-survey__question">{currentQuestion.title}</p>
            <div className="discovery-survey__options" role="listbox" aria-label={currentQuestion.title}>
              {currentQuestion.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={selectedId === opt.id}
                  className={`discovery-survey__option${selectedId === opt.id ? " is-selected" : ""}`}
                  disabled={busy}
                  onClick={() => pickOption(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <footer className="discovery-survey__foot">
              <button type="button" className="btn btn-secondary btn-sm" disabled={activeStep === 0 || busy} onClick={goBack}>
                Назад
              </button>
              <button type="button" className="btn btn-primary btn-sm" disabled={!selectedId || busy} onClick={goNext}>
                {activeStep === totalSteps - 1 ? "Завершить" : "Далее"}
              </button>
            </footer>
          </>
        ) : (
          <>
            <p className="discovery-survey__lead">
              По этим ответам мы собрали формулировку проблемы и обновили маршрут справа. Вы можете закрыть окно и вернуться
              к опросу в любой момент.
            </p>
            <ul className="discovery-survey__summary">
              {SURVEY_QUESTIONS.map((q) => (
                <li key={q.id}>
                  <span className="discovery-survey__summary-q">{q.title}</span>
                  <span className="discovery-survey__summary-a">
                    {state.answers[q.id] ? getOptionLabel(q.id, state.answers[q.id]) : "—"}
                  </span>
                </li>
              ))}
            </ul>
            {state.derivedProblem ? (
              <p className="discovery-survey__derived">
                <span className="discovery-survey__derived-label">Сформулированная задача</span>
                {state.derivedProblem}
              </p>
            ) : null}
            <footer className="discovery-survey__foot discovery-survey__foot--summary">
              <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={restart}>
                Пройти заново
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
                Закрыть
              </button>
            </footer>
            {completed ? (
              <p className="discovery-survey__meta">
                Ответов: {answeredCount} · сохранено локально в браузере
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}