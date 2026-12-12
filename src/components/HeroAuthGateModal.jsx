import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { saveCustomerAuth } from "../lib/platformAuth.js";

export default function HeroAuthGateModal({ open, targetLabel, onClose, onAuthenticated }) {
  const titleId = useId();
  const [mode, setMode] = useState("register");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    setMode("register");
    setEmail("");
    setCompany("");
    setPassword("");
    setError("");
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, targetLabel]);

  if (!open) return null;

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Укажите рабочий email.");
      return;
    }
    if (mode === "register" && !company.trim()) {
      setError("Укажите название компании.");
      return;
    }
    const displayName =
      mode === "register" ? company.trim() : company.trim() || "ООО «Демо Ритейл»";
    saveCustomerAuth({
      email: trimmedEmail,
      displayName,
      mode,
    });
    onAuthenticated?.();
  }

  const shell = (
    <div className="hero-auth-overlay" data-hero-auth-open="true">
      <button type="button" className="hero-auth-overlay__backdrop" aria-label="Закрыть" onClick={onClose} />
      <section
        className="hero-auth-overlay__dialog auth-form-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-auth-role="customer"
      >
        <div className="auth-form-card__glow" aria-hidden="true" />
        <div className="auth-form-card__inner hero-auth-overlay__inner">
          <button type="button" className="hero-auth-overlay__close" onClick={onClose} aria-label="Закрыть">
            ×
          </button>
          <p className="hero-auth-overlay__kicker">Подать заявку</p>
          <h2 id={titleId} className="hero-auth-overlay__title">
            {mode === "register" ? "Нужна регистрация" : "Войдите как заказчик"}
          </h2>
          <p className="hero-auth-overlay__lead">
            {targetLabel ? (
              <>
                Чтобы отправить заявку на <strong>{targetLabel}</strong>, зарегистрируйтесь или войдите — заявки
                принимаются от заказчиков платформы.
              </>
            ) : (
              <>Зарегистрируйтесь или войдите как заказчик, чтобы отправить заявку по подбору.</>
            )}
          </p>

          <form className="hero-auth-overlay__form" onSubmit={handleSubmit} noValidate>
            <div className="field auth-field">
              <label htmlFor="hero-auth-email">Рабочий email</label>
              <input
                className="input"
                id="hero-auth-email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {mode === "register" ? (
              <div className="field auth-field">
                <label htmlFor="hero-auth-org">Компания</label>
                <input
                  className="input"
                  id="hero-auth-org"
                  name="org"
                  type="text"
                  autoComplete="organization"
                  placeholder="ООО «Ваша компания»"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            ) : null}
            <div className="field auth-field">
              <label htmlFor="hero-auth-pass">Пароль</label>
              <input
                className="input"
                id="hero-auth-pass"
                name="password"
                type="password"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error ? (
              <p className="hero-auth-overlay__error" role="alert">
                {error}
              </p>
            ) : null}
            <button className="btn auth-submit" type="submit">
              {mode === "register" ? "Зарегистрироваться и продолжить" : "Войти и продолжить"}
            </button>
            <p className="auth-mode-switch">
              <span>{mode === "register" ? "Уже есть аккаунт?" : "У вас ещё нет аккаунта?"}</span>{" "}
              <button
                type="button"
                className="auth-mode-switch-link"
                onClick={() => {
                  setMode(mode === "register" ? "login" : "register");
                  setError("");
                }}
              >
                {mode === "register" ? "Войти" : "Зарегистрироваться"}
              </button>
            </p>
            <p className="hero-auth-overlay__hint text-muted">В демо пароль не проверяется на сервере.</p>
          </form>
        </div>
      </section>
    </div>
  );

  return createPortal(shell, document.body);
}