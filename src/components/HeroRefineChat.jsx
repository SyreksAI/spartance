import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { refineDiagnosis } from "../lib/refineDiagnosis.js";

function ChatBubble({ role, children }) {
  return (
    <div className={`hero-refine-chat__bubble hero-refine-chat__bubble--${role}`}>
      <p className="hero-refine-chat__bubble-label">{role === "user" ? "Вы" : "ИИ-ассистент"}</p>
      <div className="hero-refine-chat__bubble-text">{children}</div>
    </div>
  );
}

export default function HeroRefineChat({ open, preview, onClose, onPreviewUpdated, busy: parentBusy }) {
  const titleId = useId();
  const inputRef = useRef(null);
  const threadRef = useRef(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Уточните ограничения, интеграции или KPI — я скорректирую решение и ТЗ. Это улучшит подбор решений и исполнителей из каталога.",
    },
  ]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  async function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || busy || parentBusy) return;

    setDraft("");
    setMessages((current) => [...current, { id: `u-${Date.now()}`, role: "user", text }]);
    setBusy(true);

    try {
      const data = await refineDiagnosis(preview, text);
      onPreviewUpdated(data, text);
      setMessages((current) => [
        ...current,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: `Обновил маршрут с учётом вашего сообщения. Решение: «${data.solution}». Можно снова нажать «Мне нравится это решение» для пересчёта метча с каталогом.`,
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Не удалось обновить маршрут. Попробуйте короче сформулировать уточнение или повторите позже.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;

  const shell = (
    <div className="hero-refine-chat" data-hero-refine-open="true">
      <button type="button" className="hero-refine-chat__backdrop" aria-label="Закрыть чат" onClick={onClose} />
      <aside
        className="hero-refine-chat__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="hero-refine-chat__head">
          <div>
            <p className="hero-refine-chat__kicker">Уточнение маршрута</p>
            <h2 id={titleId} className="hero-refine-chat__title">Чат с ИИ</h2>
          </div>
          <button type="button" className="hero-refine-chat__close" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </header>

        <div className="hero-refine-chat__context" aria-label="Текущее решение">
          <p className="text-muted">Сейчас в рабочем пространстве</p>
          <p className="hero-refine-chat__context-solution">{preview.solution}</p>
        </div>

        <div ref={threadRef} className="hero-refine-chat__thread" aria-live="polite">
          {messages.map((message) => (
            <ChatBubble key={message.id} role={message.role}>
              {message.text}
            </ChatBubble>
          ))}
          {busy ? <p className="hero-refine-chat__typing text-muted">ИИ обновляет решение…</p> : null}
        </div>

        <form className="hero-refine-chat__composer" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor={`${titleId}-input`}>Сообщение ассистенту</label>
          <textarea
            id={`${titleId}-input`}
            ref={inputRef}
            className="input hero-refine-chat__input"
            rows={3}
            maxLength={800}
            placeholder="Например: нужна интеграция с Битрикс24 и ответ в Telegram за 30 секунд"
            value={draft}
            disabled={busy || parentBusy}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={busy || parentBusy || !draft.trim()}>
            {busy ? "Обновляем…" : "Отправить"}
          </button>
        </form>
      </aside>
    </div>
  );

  return createPortal(shell, document.body);
}