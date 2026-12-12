import { analyzeProblem } from "./analyzeProblem.js";
import { attachDiagnosisInsights } from "./diagnosisInsights.js";
import { diagnoseViaApi } from "./diagnoseApi.js";

export function buildFollowUpPrompt(preview, questions, answersById) {
  const lines = [
    `Бизнес-задача: ${preview.problem}`,
    `Текущее решение (заголовок): ${preview.solution}`,
    preview.solutionDetail ? `Детализация решения: ${preview.solutionDetail}` : "",
    `Эффект: ${preview.effect}`,
    `Пилот: ${preview.pilot}`,
    "",
    "Ответы заказчика на уточняющие вопросы ИИ (обязательно учесть в problem, solution, solutionDetail, effect; можно уточнить KPI):",
  ].filter(Boolean);

  for (const question of questions) {
    const answer = (answersById[question.id] ?? "").trim();
    lines.push(`— ${question.text}`);
    lines.push(`  Ответ: ${answer || "не указано (пропущено)"}`);
  }

  lines.push("");
  lines.push(
    "Обнови диагностику с учётом ответов: solution — конкретный реалистичный ИИ-сценарий (не общие слова); solutionDetail — 4–6 предложений (шаги процесса, интеграции, контроль человеком, границы пилота, KPI); effect/pilot — уточни цифры; followUpQuestions — 0–2 вопроса только если без них нельзя сузить пилот.",
  );

  return lines.join("\n");
}

/**
 * @param {object} preview
 * @param {{ id: string; text: string }[]} questions
 * @param {Record<string, string>} answersById
 */
export async function applyFollowUpAnswers(preview, questions, answersById) {
  const problem = buildFollowUpPrompt(preview, questions, answersById);
  try {
    const data = await diagnoseViaApi(problem);
    return attachDiagnosisInsights(
      { ...data, source: data.source ?? "gigachat", followUpCompleted: true },
      preview.problem,
    );
  } catch {
    return attachDiagnosisInsights(
      { ...analyzeProblem(problem), source: "offline", followUpCompleted: true },
      preview.problem,
    );
  }
}