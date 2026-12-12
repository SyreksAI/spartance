import { TOKEN_KEY, writePlatformAuth } from "./platform-auth.js";

const apiBase = `${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}/api`;

const switches = [...document.querySelectorAll("[data-auth-mode]")];
const panels = [...document.querySelectorAll("[data-auth-form]")];

function showMode(mode) {
  switches.forEach((control) => {
    const active = control.dataset.authMode === mode;
    control.classList.toggle("is-active", active);
    control.setAttribute("aria-selected", String(active));
  });
  panels.forEach((panel) => { panel.hidden = panel.dataset.authForm !== mode; });
}

function setMessage(form, message, isError = false) {
  const target = form.querySelector("[data-auth-message]");
  target.textContent = message;
  target.classList.toggle("is-error", isError);
}

async function submitAuth(form) {
  const mode = form.dataset.authForm;
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  setMessage(form, "");
  try {
    if (!form.reportValidity()) return;
    const response = await fetch(`${apiBase}/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = Array.isArray(body.detail) ? body.detail[0]?.msg : body.detail;
      throw new Error(detail || "Не удалось выполнить запрос");
    }
    localStorage.setItem(TOKEN_KEY, body.access_token);
    const meResponse = await fetch(`${apiBase}/auth/me`, { headers: { Authorization: `Bearer ${body.access_token}` } });
    const me = await meResponse.json();
    writePlatformAuth({
      role: me.role,
      email: me.email,
      displayName: me.full_name,
      mode,
      userId: me.id,
    });
    window.location.href = me.role === "executor" ? "app/executors.html" : "app/overview.html";
  } catch (error) {
    setMessage(form, error instanceof Error ? error.message : "Ошибка подключения к серверу", true);
  } finally {
    button.disabled = false;
  }
}

switches.forEach((control) => control.addEventListener("click", () => showMode(control.dataset.authMode)));
panels.forEach((form) => form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitAuth(form);
}));
