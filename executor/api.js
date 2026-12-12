import { useRef, useState } from "react";
import { api } from "../src/lib/api.js";

export function readLegacyWorkspace() {
  try {
    const saved = JSON.parse(localStorage.getItem("marshrut-ai.executor.v1"));
    if (saved?.profile && Array.isArray(saved.skills) && Array.isArray(saved.cases)) return saved;
  } catch {
    // Server data remains available when the browser storage cannot be read.
  }
  return null;
}

function draftSection(key, value) {
  if (key === "profile") {
    const { rating, price, duration, ...profile } = value;
    return { city: "", ...profile };
  }
  if (key === "cases") return value.map(({ confirmed, ...item }) => item);
  return value;
}

export function useSellerWorkspace() {
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [message, setMessage] = useState("");
  const [legacy] = useState(readLegacyWorkspace);

  async function run(operation, success = "") {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    setMessage("");
    try {
      setState(await operation());
      setMessage(success);
      return true;
    } catch (error) {
      setMessage(error.message === "Failed to fetch" ? "Не удалось подключиться к серверу." : error.message);
      return false;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function reload() {
    return run(() => api("/api/executor"));
  }

  function update(next, success) {
    const data = { revision: state.revision };
    for (const key of ["profile", "skills", "solutions", "cases", "preferences"]) {
      if (next[key] !== state[key]) data[key] = key === "preferences" ? next[key] : draftSection(key, next[key]);
    }
    if (Object.keys(data).length === 1) return Promise.resolve(false);
    return run(() => api("/api/executor", { method: "PATCH", data }), success);
  }

  function importLegacy() {
    return update({ ...state, ...legacy, solutions: legacy.solutions ?? state.solutions }, "Локальные данные импортированы");
  }

  function decide(id, status) {
    return run(() => api(`/api/executor/requests/${id}`, { method: "PATCH", data: { status } }), "Статус заявки обновлён");
  }

  function removeSolution(id) {
    return run(() => api(`/api/executor/solutions/${encodeURIComponent(id)}`, { method: "DELETE" }), "Решение удалено");
  }

  return { state, busy, message, reload, update, importLegacy, decide, removeSolution, canImport: legacy && state?.revision === 0 };
}

