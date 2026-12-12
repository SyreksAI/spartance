export const SURVEY_STORAGE_KEY = "marshrut_problem_survey_v1";

export const SURVEY_QUESTIONS = [
  {
    id: "growth",
    title: "Что сейчас сильнее всего мешает росту?",
    options: [
      { id: "leads", label: "Мало заявок или теряем клиентов по пути" },
      { id: "cost", label: "Операции съедают маржу и время" },
      { id: "overload", label: "Команда тонет в рутине, не успевает важное" },
      { id: "control", label: "Сложно контролировать качество и сроки" },
    ],
  },
  {
    id: "area",
    title: "Где чаще всего «болит» в операционке?",
    options: [
      { id: "sales", label: "Продажи и первичный контакт с клиентом" },
      { id: "support", label: "Поддержка, сервис, чаты" },
      { id: "docs", label: "Документы, договоры, согласования" },
      { id: "supply", label: "Склад, закупки, логистика" },
      { id: "finance", label: "Финансы, отчёты, сверки" },
    ],
  },
  {
    id: "symptom",
    title: "Что повторяется из недели в неделю?",
    options: [
      { id: "slow_response", label: "Клиентам и партнёрам отвечаем поздно" },
      { id: "manual_data", label: "Много ручного ввода и переноса между системами" },
      { id: "errors", label: "Ошибки из-за усталости и человеческого фактора" },
      { id: "no_status", label: "Никто не видит актуальный статус задачи" },
    ],
  },
  {
    id: "goal",
    title: "Какой результат для вас приоритетнее на пилоте?",
    options: [
      { id: "revenue", label: "Больше выручки и конверсии" },
      { id: "time", label: "Экономия времени сотрудников" },
      { id: "risk", label: "Меньше ошибок и регуляторных рисков" },
      { id: "speed", label: "Быстрее цикл сделки или процесса" },
    ],
  },
];

const GROWTH_PHRASE = {
  leads: "нестабильный поток заявок и потери на этапе первого контакта",
  cost: "высокая стоимость ручных операций",
  overload: "перегруз команды рутиной",
  control: "слабый контроль сроков и качества исполнения",
};

const AREA_PHRASE = {
  sales: "в блоке продаж и квалификации лидов",
  support: "в клиентской поддержке и чатах",
  docs: "в документообороте и согласовании договоров",
  supply: "в складе, закупках и логистике",
  finance: "в финансовых операциях и отчётности",
};

const SYMPTOM_PHRASE = {
  slow_response: "реакция на обращения запаздывает",
  manual_data: "данные дублируются вручную между системами",
  errors: "частые ошибки при однотипных операциях",
  no_status: "нет единой картины статусов по задачам",
};

const GOAL_PHRASE = {
  revenue: "нужен измеримый рост конверсии",
  time: "нужно высвободить время команды",
  risk: "нужно снизить операционные и compliance-риски",
  speed: "нужно ускорить цикл процесса",
};

export function emptySurveyState() {
  return {
    version: 1,
    answers: {},
    step: 0,
    completedAt: null,
    derivedProblem: "",
  };
}

export function loadSurveyState() {
  try {
    const raw = localStorage.getItem(SURVEY_STORAGE_KEY);
    if (!raw) return emptySurveyState();
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1) return emptySurveyState();
    return {
      ...emptySurveyState(),
      ...parsed,
      answers: typeof parsed.answers === "object" && parsed.answers ? parsed.answers : {},
    };
  } catch {
    return emptySurveyState();
  }
}

export function saveSurveyState(state) {
  localStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(state));
}

export function clearSurveyAnswers() {
  const next = emptySurveyState();
  saveSurveyState(next);
  return next;
}

export function isSurveyCompleted(state) {
  return Boolean(state?.completedAt && state?.derivedProblem);
}

export function getOptionLabel(questionId, optionId) {
  const q = SURVEY_QUESTIONS.find((item) => item.id === questionId);
  const opt = q?.options.find((item) => item.id === optionId);
  return opt?.label ?? optionId;
}

export function buildProblemFromSurveyAnswers(answers) {
  const growth = GROWTH_PHRASE[answers.growth] ?? "неочевидные узкие места в процессах";
  const area = AREA_PHRASE[answers.area] ?? "в ключевых операционных зонах";
  const symptom = SYMPTOM_PHRASE[answers.symptom] ?? "повторяются задержки и потери";
  const goal = GOAL_PHRASE[answers.goal] ?? "нужен измеримый эффект от пилота";

  return (
    `Предприниматель описал ситуацию через диагностический опрос: ${growth}; основная зона — ${area}; ` +
    `типичный симптом — ${symptom}; цель пилота — ${goal}. ` +
    `Требуется сформулировать бизнес-проблему и подобрать сценарий внедрения ИИ.`
  );
}

export function countAnswered(state) {
  return SURVEY_QUESTIONS.filter((q) => state.answers[q.id]).length;
}