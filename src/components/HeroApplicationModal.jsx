import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { readApplicantDefaults, submitCatalogApplication } from "../lib/heroCatalogApplication.js";

export default function HeroApplicationModal({ open, target, routeContext, onClose, onSubmitted }) {
  const titleId = useId();
  const defaults = readApplicantDefaults();
  const [name, setName] = useState(defaults.name);
  const [contact, setContact] = useState(defaults.contact);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    const d = readApplicantDefaults();
    setName(d.name);
    setContact(d.contact);
    setMessage("");
    setError("");
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, target]);

  if (!open || !target) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await submitCatalogApplication({
        targetType: target.targetType,
        solutionId: target.solutionId,
        executorId: target.executorId,
        displayName: target.displayName,
        name: name.trim(),
        contact: contact.trim(),
        message: message.trim(),
        matchPercent: target.matchPercent,
        routeProblem: routeContext?.problem ?? "",
        routeSolution: routeContext?.solution ?? "",
      });
      onSubmitted?.(target);
      onClose();
    } catch (err) {
      setError(err?.message ?? "Не удалось отправить заявку.");
    } finally {
      setBusy(false);
    }
  }

  const shell = (
    <div className="hero-refine-chat hero-application-modal" data-hero-application-open="true">
      <button type="button" className="hero-refine-chat__backdrop" aria-label="Закрыть" onClick={onClose} />
      <aside
        className="hero-refine-chat__panel hero-application-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="hero-refine-chat__head">
          <div>
            <p className="hero-refine-chat__kicker">
              {target.targetType === "executor" ? "Исполнитель" : "Решение из каталога"}
            </p>
            <h2 id={titleId} className="hero-refine-chat__title">
              Подать заявку
            </h2>
          </div>
          <button type="button" className="hero-refine-chat__close" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </header>

        <p className="hero-application-modal__lead">
          <strong>{target.displayName}</strong>
          {target.matchPercent != null ? (
            <> · метч {target.matchPercent}%</>
          ) : null}
        </p>

        <form className="hero-application-modal__form" onSubmit={handleSubmit}>
          <label className="hero-application-modal__field">
            Как к вам обращаться
            <input
              className="input"
              name="name"
              maxLength={120}
              required
              value={name}
              disabled={busy}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="hero-application-modal__field">
            Контакт для связи
            <input
              className="input"
              name="contact"
              maxLength={120}
              required
              value={contact}
              disabled={busy}
              onChange={(e) => setContact(e.target.value)}
            />
          </label>
          <label className="hero-application-modal__field">
            Комментарий <span className="text-muted">(необязательно)</span>
            <textarea
              className="input"
              name="message"
              rows={3}
              maxLength={1000}
              value={message}
              disabled={busy}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          {error ? (
            <p className="hero-application-modal__error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="hero-application-modal__actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} disabled={busy}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              {busy ? "Отправляем…" : "Отправить заявку"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );

  return createPortal(shell, document.body);
}