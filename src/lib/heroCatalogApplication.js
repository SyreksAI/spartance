import { api } from "./api.js";

const AUTH_KEY = "marshrut_auth";

export function readApplicantDefaults() {
  try {
    const auth = JSON.parse(localStorage.getItem(AUTH_KEY));
    return {
      name: auth?.displayName || auth?.company || "",
      contact: auth?.email || "",
    };
  } catch {
    return { name: "", contact: "" };
  }
}

/**
 * @param {{
 *   targetType: 'solution' | 'executor';
 *   solutionId?: string;
 *   executorId?: string;
 *   displayName: string;
 *   name: string;
 *   contact: string;
 *   message?: string;
 *   matchPercent?: number;
 *   routeProblem?: string;
 *   routeSolution?: string;
 * }} payload
 */
export function submitCatalogApplication(payload) {
  return api("/api/catalog/applications", { method: "POST", data: payload });
}