import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { applyFollowUpAnswers } from "../lib/followUpQuestions.js";

export default function HeroFollowUpSheet({
  open,
  preview,
  onClose,
  onPreviewUpdated,
  busy: parentBusy,
}) {
  const titleId = useId();
  const questions = preview.followUpQuestions ?? [];
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (open) setAnswers({});
  }, [open, preview.followUpQuestions]);

  if (!open || !questions.length) return null;

  const hasAnswer = Object.values(answers).some((value) => value?.trim());

  async function handleApply(event) {
    event.preventDefault();
    if (!hasAnswer || submitting || parentBusy) return;
    setSubmitting(true);
    try {
      const data = await applyFollowUpAnswers(preview, questions, answers);
      onPreviewUpdated(data);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  const shell = (
    <div className="hero-refine-chat hero-followup-sheet" data-hero-followup-open="true">
      <button type="button" className="hero-refine-chat__backdrop" aria-label="Закрыть" onClick={onClose} />
      <aside
        className="hero-refine-chat__panel hero-followup-sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="hero-refine-chat__head">
          <div>
            <p className="hero-refine-chat__kicker">По желанию</p>
            <h2 id={titleId} className="hero-refine-chat__title">
              Доп. вопросы от ИИ
            </h2>
          </div>
          <button type="button" className="hero-refine-chat__close" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </header>

        <p className="hero-followup-sheet__lead text-muted">
          Ответы помогут точнее описать решение и подбор из каталога. Можно пропустить и сразу нажать «Мне нравится это
          решение».
        </p>

        <form className="hero-followup-sheet__form" onSubmit={handleApply}>
          <ol className="hero-followup-sheet__list">
            {questions.map((question, index) => (
              <li key={question.id} className="hero-followup-sheet__item">
                <label className="hero-followup-sheet__q" htmlFor={`${titleId}-${question.id}`}>
                  <span className="hero-followup-sheet__num">{index + 1}</span>
                  {question.text}
                </label>
                <textarea
                  id={`${titleId}-${question.id}`}
                  className="input hero-followup-sheet__input"
                  rows={2}
                  maxLength={400}
                  placeholder="Краткий ответ (можно пропустить)"
                  value={answers[question.id] ?? ""}
                  disabled={submitting || parentBusy}
                  onChange={(event) =>
                    setAnswers((current) => ({ ...current, [question.id]: event.target.value }))
                  }
                />
              </li>
            ))}
          </ol>

          <div className="hero-followup-sheet__actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClose}
              disabled={submitting || parentBusy}
            >
              Пропустить
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={submitting || parentBusy || !hasAnswer}
            >
              {submitting ? "Уточняем…" : "Учесть ответы"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );

  return createPortal(shell, document.body);
}