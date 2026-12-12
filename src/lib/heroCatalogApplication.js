import { api } from "./api.js";
import { readPlatformAuth } from "./platformAuth.js";

export function readApplicantDefaults() {
  const auth = readPlatformAuth();
  return {
    name: auth?.displayName || auth?.company || "",
    contact: auth?.email || "",
  };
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