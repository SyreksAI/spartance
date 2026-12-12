const AUTH_KEY = "marshrut_auth";

export function readPlatformAuth() {
  try {
    const data = JSON.parse(localStorage.getItem(AUTH_KEY));
    if (data?.role === "customer" || data?.role === "executor") return data;
  } catch {
    /* ignore */
  }
  return null;
}

export function isCustomerAuthenticated() {
  const auth = readPlatformAuth();
  return auth?.role === "customer" && Boolean(String(auth.email || "").trim());
}

/**
 * @param {{ email: string; displayName: string; mode: 'login' | 'register' }} payload
 */
export function saveCustomerAuth(payload) {
  const entry = {
    role: "customer",
    email: String(payload.email || "").trim(),
    displayName: String(payload.displayName || "").trim() || "Компания заказчика",
    mode: payload.mode === "register" ? "register" : "login",
    at: Date.now(),
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(entry));
  return entry;
}