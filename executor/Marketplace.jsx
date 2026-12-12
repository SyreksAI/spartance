import { useState } from "react";
import { webUrl } from "./data.js";

export const demoSolutions = [{
  id: "store-bot",
  name: "ИИ-ассистент для интернет-магазина",
  description: "Отвечает на вопросы о заказах и доставке, сложные обращения передаёт менеджеру.",
  category: "Поддержка клиентов",
  integrations: "Telegram, Битрикс24",
  price: 45000,
  launch: "5 рабочих дней",
  demo: "",
  published: true,
}];

const categories = ["Поддержка клиентов", "Продажи и CRM", "Документы", "Аналитика", "Автоматизация процессов", "Другое"];
const money = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });

export function Solutions({ solutions, onChange }) {
  const [editing, setEditing] = useState(null);

  function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    for (const field of form.querySelectorAll("[required], [type=url]")) {
      if ((field.required && !values[field.name]) || (field.type === "url" && values.demo && !webUrl(values.demo))) {
        field.setCustomValidity("Проверьте значение поля.");
        field.reportValidity();
        return;
      }
    }
    const solution = { ...editing, ...values, price: Number(values.price), id: editing.id ?? crypto.randomUUID() };
    const next = editing.id ? solutions.map((item) => item.id === solution.id ? solution : item) : [...solutions, solution];
    onChange(next, "Карточка сохранена");
    setEditing(null);
  }

  return (
    <>
      <header className="page-heading executor-page-heading">
        <div><h1>Мои решения</h1><p>Готовые ИИ-продукты, которые вы предлагаете бизнесу.</p></div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({ published: false })}>
          Добавить решение
        </button>
      </header>
      {editing && (
        <form className="card card-pad executor-stack" key={editing.id ?? "new"} onSubmit={save}
          onInput={(event) => event.target.setCustomValidity?.("")}>
          <h2>{editing.id ? "Редактировать решение" : "Новое решение"}</h2>
          <label className="executor-field">Название<input className="input" name="name" defaultValue={editing.name} maxLength={120} required /></label>
          <label className="executor-field">Что делает решение<textarea className="input" name="description" rows={3} defaultValue={editing.description} maxLength={1000} required /></label>
          <div className="executor-form-grid">
            <label className="executor-field">Категория<select className="select" name="category" defaultValue={editing.category}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select></label>
            <label className="executor-field">Цена запуска, ₽<input className="input" name="price" type="number" min="0" max="999999999" defaultValue={editing.price} required /></label>
            <label className="executor-field">Срок запуска<input className="input" name="launch" defaultValue={editing.launch} maxLength={80} required /></label>
            <label className="executor-field">Интеграции<input className="input" name="integrations" defaultValue={editing.integrations} maxLength={200} /></label>
          </div>
          <label className="executor-field">Ссылка на демо<input className="input" name="demo" type="url" defaultValue={editing.demo} /></label>
          <div className="executor-section-line">
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Отмена</button>
            <button className="btn btn-primary">Сохранить карточку</button>
          </div>
        </form>
      )}
      <div className="executor-grid">
        {solutions.map((solution) => (
          <article className="card card-pad executor-stack executor-case" key={solution.id}>
            <div className="executor-case-header">
              <span>{solution.category}</span>
              <span className={solution.published ? "status status-success" : "status"}>{solution.published ? "В демо-каталоге" : "Черновик"}</span>
            </div>
            <h2>{solution.name}</h2>
            <p>{solution.description}</p>
            <p><strong>{money.format(solution.price)}</strong> · {solution.launch}</p>
            {solution.integrations && <p>Интеграции: {solution.integrations}</p>}
            {webUrl(solution.demo) && <a href={webUrl(solution.demo)} target="_blank" rel="noopener noreferrer">Открыть демо ↗</a>}
            <div className="executor-section-line">
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(solution)}>Редактировать</button>
              <button type="button" className="btn btn-ghost" onClick={() => {
                const next = solutions.map((item) => item.id === solution.id ? { ...item, published: !item.published } : item);
                onChange(next, solution.published ? "Решение снято с демо-публикации" : "Решение опубликовано в демо-режиме");
              }}>{solution.published ? "Снять с публикации" : "Опубликовать"}</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export function Requests() {
  return (
    <>
      <header className="page-heading">
        <div><h1>Заявки покупателей</h1><p>Запросы на демонстрацию и подключение готовых решений.</p></div>
      </header>
      <section className="card card-pad executor-stack">
        <h2>Заявок пока нет</h2>
        <p>В этом разделе будут запросы покупателей по конкретным продуктам после подключения каталога.</p>
        <a href="#solutions">Открыть мои решения</a>
      </section>
    </>
  );
}
