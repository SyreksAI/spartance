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

export const splitList = (value) => [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];

export function webUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
