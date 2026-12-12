import { analyzeProblem } from "./analyzeProblem.js";
import { diagnoseViaApi } from "./diagnoseApi.js";

export function buildRefinePrompt(preview, userMessage) {
  const lines = [
    `Бизнес-задача: ${preview.problem}`,
    `Текущее решение платформы: ${preview.solution}`,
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
    return { ...data, source: data.source ?? "gigachat" };
  } catch {
    return { ...analyzeProblem(problem), source: "offline" };
  }
}