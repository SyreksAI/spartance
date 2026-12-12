import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { buildCheckpointResult, buildCheckpointTest } from "../lib/problemCheckpointTest.js";

export default function ProblemCheckpointTest({ open, problem, onClose, onComplete }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const onCompleteRef = useRef(onComplete);
  onCloseRef.current = onClose;
  onCompleteRef.current = onComplete;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const test = problem ? buildCheckpointTest(problem) : null;
  const questions = test?.questions ?? [];
  const total = questions.length;
  const current = questions[step];
  const selectedIds = current && Array.isArray(answers[current.id]) ? answers[current.id] : [];

  useEffect(() => {
    if (!open) return undefined;
    setStep(0);
    setAnswers({});
    const onKey = (e) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, problem]);

  if (!open || !test) return null;

  function toggle(optionId) {
    if (!current) return;
    const questionId = current.id;
    setAnswers((prev) => {
      const currentIds = Array.isArray(prev[questionId]) ? prev[questionId] : [];
      const next = currentIds.includes(optionId)
        ? currentIds.filter((id) => id !== optionId)
        : [...currentIds, optionId];
      return { ...prev, [questionId]: next };
    });
  }

  function goNext() {
    if (!selectedIds.length) return;
    if (step < total - 1) {
      setStep((value) => value + 1);
      return;
    }
    const built = buildCheckpointResult(problem, answers);
    onCompleteRef.current?.(built);
    onCloseRef.current();
  }

  function goBack() {
    if (step === 0) return;
    setStep((value) => value - 1);
  }

  return createPortal(
    <div className="discovery-survey" data-checkpoint-test-open="true">
      <button type="button" className="discovery-survey__backdrop" aria-label="Закрыть тест" onClick={onClose} />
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
          <h2 id={titleId} className="discovery-survey__title">
            Уточним, в чём проблема
          </h2>
          <button type="button" className="discovery-survey__close" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </header>

        <p className="discovery-survey__step">
              Вопрос {step + 1} из {total}
            </p>
            <p className="discovery-survey__question">{current.title}</p>
            <p className="checkpoint-test__hint">Можно отметить несколько</p>
            <div className="discovery-survey__options" role="group" aria-label={current.title}>
              {current.options.map((opt) => {
                const selected = selectedIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    className={`discovery-survey__option discovery-survey__option--check${selected ? " is-selected" : ""}`}
                    onClick={() => toggle(opt.id)}
                  >
                    <span className="checkpoint-test__mark" aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
            <footer className="discovery-survey__foot">
              <button type="button" className="btn btn-secondary btn-sm" disabled={step === 0} onClick={goBack}>
                Назад
              </button>
              <button type="button" className="btn btn-primary btn-sm" disabled={!selectedIds.length} onClick={goNext}>
                {step === total - 1 ? "Показать результат" : "Дальше"}
              </button>
            </footer>
      </div>
    </div>,
    document.body,
  );
}
