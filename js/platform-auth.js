/** Единая сессия: API (sparta_access_token) + фасад кабинета (marshrut_auth). */

export const AUTH_KEY = "marshrut_auth";
export const TOKEN_KEY = "sparta_access_token";

export const ROLES = {
  customer: {
    id: "customer",
    destination: "/app/overview.html",
  },
  executor: {
    id: "executor",
    destination: "/executor/",
  },
};

export function readPlatformAuth() {
  try {
    const data = JSON.parse(localStorage.getItem(AUTH_KEY));
    if (data?.role === "customer" || data?.role === "executor") return data;
  } catch {
    /* ignore */
  }
  return null;
}

export function writePlatformAuth(entry) {
  const normalized = {
    role: entry.role === "executor" ? "executor" : "customer",
    email: String(entry.email || "").trim(),
    displayName: String(entry.displayName || "").trim() || "Пользователь платформы",
    mode: entry.mode === "register" ? "register" : "login",
    at: Date.now(),
    ...(entry.userId != null ? { userId: entry.userId } : {}),
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(normalized));
  return normalized;
}

export function clearPlatformSession() {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function isCustomerAuthenticated() {
  const auth = readPlatformAuth();
  return auth?.role === "customer" && Boolean(String(auth.email || "").trim());
}

function parseApiError(body, fallback) {
  const detail = body?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  return fallback;
}

export async function fetchAuthMe(token = localStorage.getItem(TOKEN_KEY)) {
  if (!token) throw new Error("Нет токена");
  const response = await fetch("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(parseApiError(body, "Сессия недействительна"));
  }
  return body;
}

function syncSessionFromUser(user, mode) {
  writePlatformAuth({
    role: user.role,
    email: user.email,
    displayName: user.full_name,
    mode,
    userId: user.id,
  });
}

export async function registerWithApi({
  email,
  password,
  organization,
  full_name,
  role = "customer",
}) {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: email.trim(),
      password,
      organization: organization.trim(),
      full_name: (full_name || organization).trim(),
      role,
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(parseApiError(body, "Не удалось зарегистрироваться"));
  }
  localStorage.setItem(TOKEN_KEY, body.access_token);
  const user = await fetchAuthMe(body.access_token);
  syncSessionFromUser(user, "register");
  return user;
}

export async function loginWithApi({ email, password, role = "customer" }) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: email.trim(),
      password,
      role,
      organization: "ООО «Демо Ритейл»",
      full_name: "Заказчик",
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(parseApiError(body, "Неверный email или пароль"));
  }
  localStorage.setItem(TOKEN_KEY, body.access_token);
  const user = await fetchAuthMe(body.access_token);
  syncSessionFromUser(user, "login");
  return user;
}

function isNetworkError(err) {
  return err instanceof TypeError || /fetch|network|подключ/i.test(String(err?.message || ""));
}

/**
 * Регистрация / вход: сначала API, при недоступности бэкенда — демо-сессия (как login.html).
 */
export async function authenticateAccount({
  mode,
  role = "customer",
  email,
  password,
  organization = "",
  displayName = "",
}) {
  const trimmedEmail = String(email || "").trim();
  if (!trimmedEmail) throw new Error("Укажите email");

  if (mode === "register") {
    if (password.length < 8) {
      throw new Error("Пароль не короче 8 символов");
    }
    const org = String(organization || displayName || "").trim();
    if (!org) throw new Error("Укажите организацию");
    try {
      return await registerWithApi({
        email: trimmedEmail,
        password,
        organization: org,
        full_name: String(displayName || org).trim(),
        role,
      });
    } catch (err) {
      if (!isNetworkError(err) && !/сервер|подключ/i.test(err.message)) throw err;
    }
  } else {
    if (!password) throw new Error("Введите пароль");
    try {
      return await loginWithApi({ email: trimmedEmail, password, role });
    } catch (err) {
      if (!isNetworkError(err) && err.message !== "Неверный email или пароль") throw err;
      if (!isNetworkError(err)) throw err;
    }
  }

  writePlatformAuth({
    role,
    email: trimmedEmail,
    displayName:
      String(displayName || organization || "").trim() ||
      (role === "customer" ? "Компания заказчика" : "Исполнитель"),
    mode: mode === "register" ? "register" : "login",
  });
  return null;
}

/** Синхронизирует marshrut_auth с действующим JWT (шапка / герой). */
export async function ensureSessionSynced() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return;
  const auth = readPlatformAuth();
  if (auth?.email) return;
  try {
    const user = await fetchAuthMe(token);
    syncSessionFromUser(user, "login");
  } catch {
    localStorage.removeItem(TOKEN_KEY);
  }
}

if (typeof window !== "undefined") {
  window.MarshrutAuth = {
    KEY: AUTH_KEY,
    TOKEN_KEY,
    ROLES,
    get: readPlatformAuth,
    set: writePlatformAuth,
    clear: clearPlatformSession,
  };
}