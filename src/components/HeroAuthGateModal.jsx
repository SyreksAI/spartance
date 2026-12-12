import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import {
  authenticateAccount,
  clearPlatformSession,
  isCustomerAuthenticated,
} from "../lib/platformAuth.js";

export default function HeroAuthGateModal({ open, targetLabel, onClose, onAuthenticated }) {
  const titleId = useId();
  const [mode, setMode] = useState("register");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    setMode("register");
    setEmail("");
    setCompany("");
    setPassword("");
    setError("");
    setBusy(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, targetLabel]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await authenticateAccount({
        mode,
        role: "customer",
        email,
        password,
        organization: company,
        displayName: company.trim(),
      });
      if (!isCustomerAuthenticated()) {
        clearPlatformSession();
        throw new Error("Заявки принимают заказчики. Используйте email заказчика или зарегистрируйте компанию.");
      }
      onAuthenticated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось войти");
    } finally {
      setBusy(false);
    }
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
                Чтобы отправить заявку на <strong>{targetLabel}</strong>, зарегистрируйтесь или войдите — тот же
                аккаунт, что для{" "}
                <a href="login.html?role=customer" className="hero-auth-overlay__inline-link">
                  входа на платформу
                </a>{" "}
                и{" "}
                <a href="login-api.html" className="hero-auth-overlay__inline-link">
                  login-api
                </a>
                .
              </>
            ) : (
              <>
                Зарегистрируйтесь или войдите как заказчик — единая учётная запись с{" "}
                <a href="login.html?role=customer" className="hero-auth-overlay__inline-link">
                  login.html
                </a>
                .
              </>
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
                disabled={busy}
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
                  name="organization"
                  type="text"
                  autoComplete="organization"
                  placeholder="ООО «Ваша компания»"
                  required
                  disabled={busy}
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
                minLength={mode === "register" ? 8 : undefined}
                required
                disabled={busy}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error ? (
              <p className="hero-auth-overlay__error" role="alert">
                {error}
              </p>
            ) : null}
            <button className="btn auth-submit" type="submit" disabled={busy}>
              {busy
                ? "Подключаем…"
                : mode === "register"
                  ? "Зарегистрироваться и продолжить"
                  : "Войти и продолжить"}
            </button>
            <p className="auth-mode-switch">
              <span>{mode === "register" ? "Уже есть аккаунт?" : "У вас ещё нет аккаунта?"}</span>{" "}
              <button
                type="button"
                className="auth-mode-switch-link"
                disabled={busy}
                onClick={() => {
                  setMode(mode === "register" ? "login" : "register");
                  setError("");
                }}
              >
                {mode === "register" ? "Войти" : "Зарегистрироваться"}
              </button>
            </p>
            <p className="hero-auth-overlay__hint text-muted">
              Аккаунт общий с кабинетом заказчика. Пароль при регистрации — не короче 8 символов.
            </p>
          </form>
        </div>
      </section>
    </div>
  );

  return createPortal(shell, document.body);
}