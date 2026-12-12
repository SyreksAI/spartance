export const industries = ["Торговля", "Услуги", "Производство"];
export const levels = ["Начинающий", "Средний", "Эксперт"];
export const availability = ["Доступен для пилота", "Ограниченная доступность", "Недоступен"];

export const skillOptions = [
  "Создание чат-ботов",
  "Автоматизация обработки заявок",
  "Анализ документов",
  "Интеграция с CRM",
  "Работа с GigaChat",
  "Создание AI-ассистентов",
];

export const initialState = {
  profile: {
    name: "Студия «Север»",
    city: "Краснодар",
    logo: "",
    description: "Создаём ИИ-ассистентов и автоматизируем обработку заявок. Подключаем решения к CRM и проверяем эффект на пилотах с измеримыми KPI.",
    technologies: ["GigaChat", "Чат-боты", "Автоматизация", "Аналитика"],
    industries,
    experience: "4 года",
    price: 120000,
    duration: "3–4 недели",
    rating: 4.8,
    availability: availability[0],
  },
  skills: [
    { name: skillOptions[0], level: levels[2] },
    { name: skillOptions[1], level: levels[2] },
    { name: skillOptions[2], level: levels[1] },
    { name: skillOptions[3], level: levels[1] },
    { name: skillOptions[4], level: levels[2] },
    { name: skillOptions[5], level: levels[1] },
  ],
  cases: [
    {
      id: "demo-store-bot",
      title: "Чат-бот для интернет-магазина",
      problem: "Менеджеры вручную отвечали на типовые вопросы о заказах и доставке.",
      work: "Создали чат-бота с базой знаний. Сложные обращения бот передавал менеджеру.",
      technologies: ["GigaChat", "Чат-боты"],
      result: "Покупатели стали получать ответы на типовые вопросы сразу.",
      metrics: "500 обращений обработано · 82% вопросов закрыто без менеджера",
      link: "",
      image: "",
      confirmed: true,
    },
  ],
};

export const splitList = (value) => [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];

export function webUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
