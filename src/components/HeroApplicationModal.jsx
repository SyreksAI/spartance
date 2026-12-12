import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { readPlatformAuth } from "../lib/platformAuth.js";
import { submitCatalogApplication } from "../lib/heroCatalogApplication.js";

export default function HeroApplicationModal({ open, target, routeContext, onClose, onSubmitted }) {
  const titleId = useId();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    setMessage("");
    setError("");
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, target]);

  if (!open || !target) return null;

  const auth = readPlatformAuth();
  const applicantName = auth?.displayName || auth?.company || "";
  const applicantContact = auth?.email || "";

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    if (!applicantName.trim() || !applicantContact.trim()) {
      setError("Не удалось определить профиль заказчика. Войдите снова.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await submitCatalogApplication({
        targetType: target.targetType,
        solutionId: target.solutionId,
        executorId: target.executorId,
        displayName: target.displayName,
        name: applicantName.trim(),
        contact: applicantContact.trim(),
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

  const targetKind = target.targetType === "executor" ? "Исполнитель" : "Решение";

  const shell = (
    <div className="hero-auth-overlay hero-application-modal" data-hero-application-open="true">
      <button type="button" className="hero-auth-overlay__backdrop" aria-label="Закрыть" onClick={onClose} />
      <section
        className="hero-auth-overlay__dialog hero-application-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <button type="button" className="hero-auth-overlay__close" onClick={onClose} aria-label="Закрыть">
          ×
        </button>
        <p className="hero-auth-overlay__kicker">Заявка по подбору</p>
        <h2 id={titleId} className="hero-auth-overlay__title">
          Отправить заявку
        </h2>

        <OutputTargetCard kind={targetKind} name={target.displayName} matchPercent={target.matchPercent} />

        <div className="hero-application-modal__from">
          <p className="hero-application-modal__from-label">От кого</p>
          <p className="hero-application-modal__from-value">
            {applicantName}
            <span className="text-muted"> · {applicantContact}</span>
          </p>
        </div>

        <form className="hero-application-modal__form" onSubmit={handleSubmit}>
          <label className="hero-application-modal__field">
            Сообщение исполнителю <span className="text-muted">(необязательно)</span>
            <textarea
              className="input"
              name="message"
              rows={3}
              maxLength={1000}
              placeholder="Кратко: сроки, контекст, что важно обсудить на первом звонке"
              value={message}
              disabled={busy}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          <p className="hero-application-modal__note text-muted">
            К задаче из диагностики и выбранной позиции приложим автоматически — исполнитель увидит заявку в кабинете.
          </p>
          {error ? (
            <p className="hero-application-modal__error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="hero-application-modal__actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} disabled={busy}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? "Отправляем…" : "Отправить заявку"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );

  return createPortal(shell, document.body);
}

function OutputTargetCard({ kind, name, matchPercent }) {
  return (
    <div className="hero-application-modal__target">
      <span className="hero-application-modal__target-kind">{kind}</span>
      <span className="hero-application-modal__target-name">{name}</span>
      {matchPercent != null ? (
        <span className="hero-application-modal__target-match">Метч {matchPercent}%</span>
      ) : null}
    </div>
  );
}