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
      <span className="hero-match-percent__ring" aria-hidden="true">
        <span className="hero-match-percent__value">{value}%</span>
      </span>
      <span className="hero-match-percent__label">метч</span>
    </p>
  );
}

function MatchAnalytics({ reason, signals, label = "Почему подобрали" }) {
  if (!reason && !signals?.length) return null;
  return (
    <div className="hero-match-analytics" aria-label={label}>
      <p className="hero-match-analytics__kicker">{label}</p>
      {reason ? <p className="hero-match-analytics__text">{reason}</p> : null}
      {signals?.length ? (
        <ul className="hero-match-signals" aria-label="Совпавшие признаки">
          {signals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default function HeroMatchResults({ loading, matches }) {
  if (loading) {
    return (
      <section className="hero-match" aria-live="polite" aria-busy="true">
        <header className="hero-match__head">
          <h2 className="hero-match__title">Подбираем из каталога</h2>
          <p className="hero-match__lead text-muted">
            Считаем близость решений и исполнителей к вашему маршруту и ТЗ…
          </p>
        </header>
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
          Топ‑3 по близости к проблеме и предложенному решению. Под каждой позицией — краткий разбор, почему она в списке.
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
              <li
                key={solution.id}
                className={`hero-match-card hero-match-card--solution${index === 0 ? " hero-match-card--lead" : ""}`}
              >
                <div className="hero-match-card__head">
                  <div className="hero-match-card__identity">
                    <span className="hero-match-chip">{solution.category}</span>
                    {index === 0 ? <span className="hero-match-badge">Лучший метч</span> : null}
                  </div>
                  <MatchPercent value={solution.matchPercent} />
                </div>
                <div className="hero-match-card__top">
                  <h4 className="hero-match-card__title">{solution.name}</h4>
                  <p className="hero-match-card__desc">{solution.description}</p>
                </div>
                <MatchAnalytics reason={solution.matchReason} signals={solution.matchSignals} />
                <ul className="hero-match-facts" aria-label="Параметры решения">
                  <li>
                    <span className="hero-match-facts__key">Цена</span>
                    <span className="hero-match-facts__val">{formatSolutionPrice(solution.price)}</span>
                  </li>
                  <li>
                    <span className="hero-match-facts__key">Запуск</span>
                    <span className="hero-match-facts__val">{solution.launch}</span>
                  </li>
                  {solution.integrations ? (
                    <li className="hero-match-facts__item--wide">
                      <span className="hero-match-facts__key">Интеграции</span>
                      <span className="hero-match-facts__val">{solution.integrations}</span>
                    </li>
                  ) : null}
                </ul>
                <div className="hero-match-card__foot">
                  <StarRating value={solution.rating ?? 4.5} label="Оценка решения в каталоге" />
                  <a className="btn btn-secondary btn-sm hero-match-card__cta" href="marketplace.html">
                    Подробнее в каталоге
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="hero-match__subtitle">Исполнители</h3>
          <ul className="hero-match__grid hero-match__grid--executors">
            {executors.map((executor, index) => (
              <li
                key={executor.id}
                className={`hero-match-card hero-match-card--executor${index === 0 ? " hero-match-card--lead" : ""}`}
              >
                <div className="hero-match-card__head">
                  <div className="hero-match-card__identity">
                    {index === 0 ? <span className="hero-match-badge">Рекомендуем</span> : null}
                  </div>
                  <MatchPercent value={executor.matchPercent} />
                </div>
                <div className="hero-match-card__top">
                  <h4 className="hero-match-card__title">{executor.name}</h4>
                  <p className="hero-match-card__desc">{executor.focus}</p>
                </div>
                <MatchAnalytics
                  reason={executor.matchReason}
                  signals={executor.matchSignals}
                  label="Почему этот исполнитель"
                />
                <ul className="hero-match-facts" aria-label="Показатели исполнителя">
                  <li>
                    <span className="hero-match-facts__key">Пилоты</span>
                    <span className="hero-match-facts__val">{executor.pilots}</span>
                  </li>
                  <li>
                    <span className="hero-match-facts__key">Срок</span>
                    <span className="hero-match-facts__val">~{executor.avgWeeks} нед.</span>
                  </li>
                  <li className="hero-match-facts__item--wide">
                    <span className="hero-match-facts__key">Отрасли</span>
                    <span className="hero-match-facts__val">{executor.industries.join(", ")}</span>
                  </li>
                </ul>
                <div className="hero-match-card__foot">
                  <StarRating value={executor.rating} />
                  <a className="btn btn-ghost btn-sm hero-match-card__cta" href="app/executors.html">
                    Профиль в кабинете
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}