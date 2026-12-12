/**
 * @param {string} problem
 * @returns {Promise<{ problem: string; solution: string; effect: string; pilot: string; source?: string }>}
 */
export async function diagnoseViaApi(problem) {
  const res = await fetch("/api/diagnose", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ problem }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || data?.error || res.statusText;
    throw new Error(typeof msg === "string" ? msg : "diagnose_failed");
  }

  return data;
}