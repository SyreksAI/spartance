const STORAGE_KEY = "marshrut_customer_workspace_tone";

const LIGHT = {
  bg: "#f7f8fa",
  surface: "#ffffff",
  text: "#111827",
  textSecondary: "#667085",
  textMuted: "#98a2b3",
  border: "#e4e7ec",
  borderStrong: "#d0d5dd",
  accentSoft: "#eff4ff",
};

const DARK = {
  bg: "#0c1117",
  surface: "#151d28",
  text: "#f1f5f9",
  textSecondary: "#94a3b8",
  textMuted: "#64748b",
  border: "#243044",
  borderStrong: "#334155",
  accentSoft: "#1e3a5f",
};

function mixHex(from, to, amount) {
  const read = (hex) => [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
  const [r1, g1, b1] = read(from);
  const [r2, g2, b2] = read(to);
  const channel = (start, end) => Math.round(start + (end - start) * amount);
  const hex = (value) => value.toString(16).padStart(2, "0");
  return `#${hex(channel(r1, r2))}${hex(channel(g1, g2))}${hex(channel(b1, b2))}`;
}

export function getWorkspaceTone() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null || saved === "") return 0;
  const value = Number(saved);
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}

export function applyWorkspaceTone(percent) {
  const tone = Math.min(100, Math.max(0, Number(percent) || 0)) / 100;
  const root = document.documentElement;
  root.style.setProperty("--bg", mixHex(LIGHT.bg, DARK.bg, tone));
  root.style.setProperty("--surface", mixHex(LIGHT.surface, DARK.surface, tone));
  root.style.setProperty("--text", mixHex(LIGHT.text, DARK.text, tone));
  root.style.setProperty("--text-secondary", mixHex(LIGHT.textSecondary, DARK.textSecondary, tone));
  root.style.setProperty("--text-muted", mixHex(LIGHT.textMuted, DARK.textMuted, tone));
  root.style.setProperty("--border", mixHex(LIGHT.border, DARK.border, tone));
  root.style.setProperty("--border-strong", mixHex(LIGHT.borderStrong, DARK.borderStrong, tone));
  root.style.setProperty("--accent-soft", mixHex(LIGHT.accentSoft, DARK.accentSoft, tone));
  root.dataset.workspaceTone = String(Math.round(tone * 100));
}

export function setWorkspaceTone(percent) {
  const value = Math.min(100, Math.max(0, Math.round(Number(percent) || 0)));
  localStorage.setItem(STORAGE_KEY, String(value));
  applyWorkspaceTone(value);
  return value;
}

export function initWorkspaceTheme() {
  applyWorkspaceTone(getWorkspaceTone());
}