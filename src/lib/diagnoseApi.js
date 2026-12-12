const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

/**
 * @param {string} problem
 * @returns {Promise<{ problem: string; solution: string; effect: string; pilot: string; source?: string }>}
 */
export async function diagnoseViaApi(problem) {
  const token = localStorage.getItem("sparta_access_token");
  const res = await fetch(`${API_BASE_URL}/api/diagnostics`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ problem }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || data?.error || res.statusText;
    throw new Error(typeof msg === "string" ? msg : "diagnose_failed");
  }

  return data;
}
