import { getWorkspaceTone, setWorkspaceTone } from "./workspaceTheme.js";

const CUSTOMER_KEY = "marshrut_customer_platform_settings";
const EXECUTOR_KEY = "marshrut_executor_platform_settings";

function clone(value) {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function mergeDeep(base, patch) {
  if (!patch || typeof patch !== "object") return clone(base);
  const out = clone(base);
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === "object" && !Array.isArray(value) && typeof out[key] === "object") {
      out[key] = mergeDeep(out[key], value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

export const defaultCustomerSettings = {
  account: {
    locale: "ru-RU",
    timezone: "Europe/Moscow",
    dateFormat: "DD.MM.YYYY",
  },
  appearance: {
    themeTone: 0,
    compactUI: false,
    reduceMotion: false,
  },
  notifications: {
    channels: { email: true, inApp: true, push: false },
    digest: "daily",
    events: {
      kpi: true,
      pilotStatus: true,
      escrow: true,
      diagnostics: true,
      tasks: true,
      weeklyReport: true,
      marketing: false,
    },
  },
  workspace: {
    orgDisplayName: "ООО «Демо Ритейл»",
    defaultCurrency: "RUB",
  },
  security: {
    twoFactorEnabled: false,
  },
  privacy: {
    productAnalytics: true,
    shareBenchmarks: false,
  },
};

export const defaultExecutorSettings = {
  account: {
    locale: "ru-RU",
    timezone: "Europe/Moscow",
    dateFormat: "DD.MM.YYYY",
  },
  appearance: {
    themeTone: 0,
    compactUI: false,
    reduceMotion: false,
  },
  notifications: {
    channels: { email: true, inApp: true },
    digest: "instant",
    events: {
      newRequest: true,
      requestReminder: true,
      solutionPublished: true,
      catalogViews: false,
    },
  },
  catalog: {
    autoDeclineSpam: true,
    showPhoneInRequests: false,
    defaultPublished: false,
  },
  security: {
    twoFactorEnabled: false,
  },
};

export function loadCustomerSettings() {
  try {
    const saved = localStorage.getItem(CUSTOMER_KEY);
    const merged = mergeDeep(defaultCustomerSettings, saved ? JSON.parse(saved) : {});
    merged.appearance.themeTone = getWorkspaceTone();
    return merged;
  } catch {
    return mergeDeep(defaultCustomerSettings, { appearance: { themeTone: getWorkspaceTone() } });
  }
}

export function saveCustomerSettings(settings) {
  const payload = mergeDeep(defaultCustomerSettings, settings);
  localStorage.setItem(CUSTOMER_KEY, JSON.stringify(payload));
  setWorkspaceTone(payload.appearance.themeTone);
  return payload;
}

export function loadExecutorSettings(serverPreferences) {
  try {
    const saved = localStorage.getItem(EXECUTOR_KEY);
    const fromServer = serverPreferences && typeof serverPreferences === "object" ? serverPreferences : {};
    const merged = mergeDeep(defaultExecutorSettings, mergeDeep(fromServer, saved ? JSON.parse(saved) : {}));
    if (merged.appearance?.themeTone != null) {
      setWorkspaceTone(merged.appearance.themeTone);
    }
    return merged;
  } catch {
    return mergeDeep(defaultExecutorSettings, serverPreferences ?? {});
  }
}

export function saveExecutorSettings(settings) {
  const payload = mergeDeep(defaultExecutorSettings, settings);
  localStorage.setItem(EXECUTOR_KEY, JSON.stringify(payload));
  setWorkspaceTone(payload.appearance.themeTone);
  return payload;
}

export async function changePasswordWithApi({ currentPassword, newPassword }) {
  const token = localStorage.getItem("sparta_access_token");
  if (!token) {
    throw new Error("Войдите через login-api.html, чтобы сменить пароль на сервере.");
  }
  const apiBase = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
  const response = await fetch(`${apiBase}/api/auth/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(typeof body.detail === "string" ? body.detail : "Не удалось сменить пароль.");
  }
}
