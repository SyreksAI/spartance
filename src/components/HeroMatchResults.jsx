import { formatSolutionPrice } from "../lib/heroSolutionMatch.js";

function StarRating({ value, label }) {
  const display = value.toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <p className="hero-match-rating" aria-label={label ?? `Рейтинг ${display} из 5`}>
      <span className="hero-match-stars" aria-hidden="true">
        ★★★★★
        <span style={{ width: `${Math.min(5, Math.max(0, value)) * 20}%` }}>★★★★★</span>
      </span>
      <strong>{display}</strong>
    </p>
  );
}

function MatchPercent({ value, label }) {
  return (
    <p className="hero-match-percent" aria-label={label ?? `Совпадение с задачей ${value} процентов`}>
      <span className="hero-match-percent__value">{value}%</span>
      <span className="hero-match-percent__label">совпадение с задачей</span>
    </p>
  );
}

export default function HeroMatchResults({ loading, matches }) {
  if (loading) {
    return (
      <section className="hero-match" aria-live="polite" aria-busy="true">
        <h2 className="hero-match__title">Подбираем из каталога</h2>
        <p className="hero-match__lead text-muted">
          Считаем близость решений и исполнителей к вашему маршруту и ТЗ…
        </p>
        <ul className="hero-match__grid hero-match__grid--skeleton" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <li key={key} className="hero-match-card hero-match-card--ghost" />
          ))}
        </ul>
      </section>
    );
  }

  if (!matches) return null;

  const { summary, solutions, executors } = matches;

  return (
    <section className="hero-match" aria-label="Подобранные решения и исполнители">
      <header className="hero-match__head">
        <h2 className="hero-match__title">Варианты из каталога под вашу задачу</h2>
        <p className="hero-match__lead text-muted">
          Сортировка по близости к диагностике (проблема, потери, слепые зоны, решение, эффект). У каждой позиции — процент метча и краткий разбор.
        </p>
      </header>

      {summary ? (
        <aside className="hero-match-summary" aria-label="Статистика подбора">
          <p className="hero-match-summary__text">{summary.rationale}</p>
          <ul className="hero-match-summary__stats">
            <li>
              <span className="hero-match-summary__value">{summary.tokenCount}</span>
              <span className="hero-match-summary__key">признаков из маршрута</span>
            </li>
            <li>
              <span className="hero-match-summary__value">{summary.catalogSolutions}</span>
              <span className="hero-match-summary__key">решений в выборке</span>
            </li>
            <li>
              <span className="hero-match-summary__value">{summary.topSolutionPercent}%</span>
              <span className="hero-match-summary__key">лучший метч · решение</span>
            </li>
            <li>
              <span className="hero-match-summary__value">{summary.topExecutorPercent}%</span>
              <span className="hero-match-summary__key">лучший метч · исполнитель</span>
            </li>
          </ul>
        </aside>
      ) : null}

      <div className="hero-match__columns">
        <div>
          <h3 className="hero-match__subtitle">Готовые решения</h3>
          <ul className="hero-match__grid">
            {solutions.map((solution, index) => (
              <li key={solution.id} className="hero-match-card">
                <div className="hero-match-card__head">
                  <MatchPercent value={solution.matchPercent} />
                  {index === 0 ? <span className="hero-match-badge">Максимальная уверенность</span> : null}
                </div>
                <div className="hero-match-card__top">
                  <p className="hero-match-card__meta">{solution.category}</p>
                  <h4 className="hero-match-card__title">{solution.name}</h4>
                  <p className="hero-match-card__desc">{solution.description}</p>
                </div>
                <p className="hero-match-card__facts">
                  {formatSolutionPrice(solution.price)} · запуск {solution.launch}
                  {solution.integrations ? <> · {solution.integrations}</> : null}
                </p>
                {solution.matchReason ? (
                  <p className="hero-match-card__reason">{solution.matchReason}</p>
                ) : null}
                {solution.matchSignals?.length ? (
                  <ul className="hero-match-signals" aria-label="Совпавшие признаки">
                    {solution.matchSignals.map((signal) => (
                      <li key={signal}>{signal}</li>
                    ))}
                  </ul>
                ) : null}
                <StarRating value={solution.rating ?? 4.5} label="Оценка решения в каталоге" />
                <a className="btn btn-secondary btn-sm" href="marketplace.html">
                  Подробнее в каталоге
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="hero-match__subtitle">Исполнители</h3>
          <ul className="hero-match__grid hero-match__grid--executors">
            {executors.map((executor, index) => (
              <li key={executor.id} className="hero-match-card hero-match-card--executor">
                <div className="hero-match-card__head">
                  <MatchPercent value={executor.matchPercent} />
                  {index === 0 ? <span className="hero-match-badge">Рекомендуем</span> : null}
                </div>
                <div className="hero-match-card__top">
                  <h4 className="hero-match-card__title">{executor.name}</h4>
                  <p className="hero-match-card__desc">{executor.focus}</p>
                </div>
                <StarRating value={executor.rating} />
                <p className="hero-match-card__facts">
                  {executor.pilots} пилот(ов) · срок ~{executor.avgWeeks} нед. · {executor.industries.join(", ")}
                </p>
                {executor.matchReason ? (
                  <p className="hero-match-card__reason">{executor.matchReason}</p>
                ) : null}
                {executor.matchSignals?.length ? (
                  <ul className="hero-match-signals" aria-label="Совпавшие признаки">
                    {executor.matchSignals.map((signal) => (
                      <li key={signal}>{signal}</li>
                    ))}
                  </ul>
                ) : null}
                <a className="btn btn-ghost btn-sm" href="app/executors.html">
                  Профиль в кабинете
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}