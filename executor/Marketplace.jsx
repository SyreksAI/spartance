import { useState } from "react";
import { webUrl } from "./data.js";

const categories = ["Поддержка клиентов", "Продажи и CRM", "Документы", "Аналитика", "Автоматизация процессов", "Другое"];
const money = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });

export function Solutions({ solutions, onChange, onDelete, busy }) {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  async function save(event) {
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
    if (await onChange(next, "Карточка сохранена")) setEditing(null);
  }

  return (
    <>
      <header className="page-heading executor-page-heading">
        <div><h1>Мои решения</h1><p>Готовые ИИ-продукты, которые вы предлагаете бизнесу.</p></div>
        <button type="button" className="btn btn-primary" disabled={busy || Boolean(deleting)}
          onClick={() => setEditing({ published: false })}>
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
            <button className="btn btn-primary" disabled={busy}>Сохранить карточку</button>
          </div>
        </form>
      )}
      {!solutions.length && !editing && <p className="card card-pad">У вас пока нет решений.</p>}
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
            {deleting === solution.id ? (
              <div className="executor-stack">
                <p>Удалить это решение? Карточка исчезнет из каталога, а поступившие заявки сохранятся.</p>
                <div className="executor-section-line">
                  <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setDeleting(null)}>Отмена</button>
                  <button type="button" className="btn executor-delete-action" disabled={busy}
                    onClick={async () => {
                      if (await onDelete(solution.id)) setDeleting(null);
                    }}>Удалить решение</button>
                </div>
              </div>
            ) : (
              <div className="executor-section-line">
                <button type="button" className="btn btn-secondary" disabled={busy || Boolean(deleting)}
                  onClick={() => setEditing(solution)}>Редактировать</button>
                <div className="executor-solution-actions">
                  <button type="button" className="btn btn-ghost" disabled={busy || Boolean(editing || deleting)} onClick={() => {
                    const next = solutions.map((item) => item.id === solution.id ? { ...item, published: !item.published } : item);
                    onChange(next, solution.published ? "Решение снято с демо-публикации" : "Решение опубликовано в демо-режиме");
                  }}>{solution.published ? "Снять с публикации" : "Опубликовать"}</button>
                  <button type="button" className="btn executor-delete-action executor-delete-icon" disabled={busy || Boolean(editing || deleting)}
                    aria-label="Удалить" title="Удалить решение" onClick={() => setDeleting(solution.id)}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                      <path d="M3 6h18" />
                      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  );
}

const requestStatuses = {
  new: "Новая",
  accepted: "Принята",
  declined: "Отклонена",
};

const requestKinds = {
  demo: "Запрос на демо",
  connection: "Заявка на пилот / подключение",
};

export function Requests({ requests, onDecision, onRefresh, busy }) {
  const newCount = requests.filter((item) => item.status === "new").length;

  return (
    <>
      <header className="page-heading executor-page-heading">
        <div>
          <h1>Заявки покупателей</h1>
          <p>Запросы с лендинга, каталога и подбора по маршруту.</p>
        </div>
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={onRefresh}>Обновить</button>
      </header>
      {newCount > 0 ? (
        <div className="executor-request-alert" role="status">
          {newCount === 1
            ? "Новая заявка ждёт ответа."
            : `Новых заявок: ${newCount}. Примите или отклоните их.`}
        </div>
      ) : null}
      {requests.length ? (
        <div className="executor-stack">
          {requests.map((request) => (
            <article key={request.id} className="card card-pad executor-stack">
              <header className="executor-case-header">
                <h2>
                  {request.targetType === "executor" ? request.executorName || request.solutionName : request.solutionName}
                </h2>
                <span className={`status ${request.status === "new" ? "status-warning" : ""}`}>
                  {requestStatuses[request.status]}
                </span>
              </header>
              <p>
                {request.targetType === "executor" ? "Заявка на исполнителя" : "Заявка на решение"}
                {" · "}
                {requestKinds[request.kind] ?? request.kind}
                {request.matchPercent != null ? ` · метч ${request.matchPercent}%` : ""}
              </p>
              <p>{request.name} · {request.contact}</p>
              {request.message && <p className="executor-request-message">{request.message}</p>}
              {request.status === "new" && (
                <div className="executor-section-line">
                  <button type="button" className="btn btn-primary" disabled={busy} onClick={() => onDecision(request.id, "accepted")}>Принять</button>
                  <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => onDecision(request.id, "declined")}>Отклонить</button>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <section className="card card-pad executor-stack">
          <h2>Заявок пока нет</h2>
          <a href="/catalog.html">Открыть каталог решений</a>
        </section>
      )}
    </>
  );
}
