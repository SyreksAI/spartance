import { useEffect, useState } from "react";
import { api } from "../../lib/api.js";

const currency = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });

export function PublishedSolutions() {
  const [solutions, setSolutions] = useState(null);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api("/api/catalog/solutions", { signal: controller.signal }).then(setSolutions).catch((error) => {
      if (!controller.signal.aborted) setNotice(error.message);
    });
    return () => controller.abort();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api("/api/catalog/requests", { method: "POST", data: { ...values, solutionId: selected.id } });
      setSelected(null);
      setNotice("Заявка отправлена продавцу.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="stack-4">
      {(solutions ?? []).map((solution) => (
        <article className="card card-pad stack-4" key={solution.id}>
          <div>
            <p>{solution.category}</p>
            <h2>{solution.name}</h2>
            <p>{solution.description}</p>
            <p>{currency.format(solution.price)} · {solution.launch}</p>
            {solution.integrations && <p>Интеграции: {solution.integrations}</p>}
            {solution.demo && <a href={solution.demo} target="_blank" rel="noopener noreferrer">Открыть демо ↗</a>}
          </div>
          {selected?.id === solution.id ? (
            <form className="stack-4" onSubmit={submit}>
              <label className="field">Как к вам обращаться<input name="name" className="input" maxLength={120} required /></label>
              <label className="field">Контакт для связи<input name="contact" className="input" maxLength={120} required /></label>
              <label className="field">Тип заявки<select className="select" name="kind">
                <option value="demo">Демонстрация</option>
                <option value="connection">Подключение</option>
              </select></label>
              <label className="field">Комментарий<textarea className="input" name="message" maxLength={1000} /></label>
              <button type="submit" className="btn btn-primary" disabled={busy}>Отправить заявку</button>{" "}
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setSelected(null)}>Отмена</button>
            </form>
          ) : (
            <button type="button" className="btn btn-primary" disabled={busy}
              onClick={() => { setSelected(solution); setNotice(""); }}>Оставить заявку</button>
          )}
        </article>
      ))}
      {solutions?.length === 0 && <p>В каталоге пока нет опубликованных решений.</p>}
      <p role="status">{notice}</p>
    </section>
  );
}

