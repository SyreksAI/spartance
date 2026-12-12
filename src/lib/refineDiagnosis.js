import { analyzeProblem } from "./analyzeProblem.js";
import { attachDiagnosisInsights } from "./diagnosisInsights.js";
import { diagnoseViaApi } from "./diagnoseApi.js";

export function buildRefinePrompt(preview, userMessage) {
  const lines = [
    `Бизнес-задача: ${preview.problem}`,
    `Формулировка для ЛПР: ${preview.problemFraming ?? preview.problem}`,
    `Что теряем: ${preview.losses ?? "уточнить"}`,
    `Слепые зоны: ${preview.blindSpots ?? "уточнить"}`,
    `Текущее решение (заголовок): ${preview.solution}`,
    preview.solutionDetail ? `Детализация: ${preview.solutionDetail}` : "",
    `Ожидаемый эффект: ${preview.effect}`,
    `Пилот: ${preview.pilot}`,
    "",
    `Уточнение или пожелание заказчика (учесть в обновлённом маршруте): ${userMessage}`,
  ];
  return lines.join("\n");
}

/**
 * @param {{ problem: string; solution: string; effect: string; pilot: string }} preview
 * @param {string} userMessage
 */
export async function refineDiagnosis(preview, userMessage) {
  const problem = buildRefinePrompt(preview, userMessage);
  try {
    const data = await diagnoseViaApi(problem);
    return attachDiagnosisInsights(
      { ...data, source: data.source ?? "gigachat" },
      preview.problem,
    );
  } catch {
    return attachDiagnosisInsights(
      { ...analyzeProblem(problem), source: "offline" },
      preview.problem,
    );
  }
}