const DIRECTIONS = [
  {
    id: "support",
    title: "Поддержка и L1",
    summary: "ассистенты, RAG, маршрутизация обращений",
    fan: -14,
    hue: "228",
  },
  {
    id: "sales",
    title: "Продажи и лиды",
    summary: "квалификация, ответы в мессенджерах, CRM",
    fan: -5,
    hue: "244",
  },
  {
    id: "ops",
    title: "Операции и склад",
    summary: "прогноз спроса, пополнение, логистика",
    fan: 5,
    hue: "192",
  },
  {
    id: "compliance",
    title: "Документы и compliance",
    summary: "IDP, согласование договоров, контроль полей",
    fan: 14,
    hue: "215",
  },
];

function DirectionIcon({ id }) {
  const paths = {
    support: (
      <>
        <path d="M12 3a7 7 0 0 0-7 7v2.5l-2 2.5h18l-2-2.5V10a7 7 0 0 0-7-7Z" />
        <path d="M9 21h6" />
      </>
    ),
    sales: (
      <>
        <path d="M4 19h16" />
        <path d="M7 19V9l5-4 5 4v10" />
        <path d="M10 13h4" />
      </>
    ),
    ops: (
      <>
        <path d="M4 7h16v12H4z" />
        <path d="M4 11h16" />
        <path d="M9 7V4h6v3" />
      </>
    ),
    compliance: (
      <>
        <path d="M8 4h8l2 4v12H6V4z" />
        <path d="M9 12h6" />
        <path d="M9 16h4" />
      </>
    ),
  };

  return (
    <svg
      className="catalog-card__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[id]}
    </svg>
  );
}

export default function CatalogDirections() {
  return (
    <div className="catalog-section__wrap">
    <div className="catalog-creative">
      <div className="catalog-creative__glow" aria-hidden="true" />

      <header className="catalog-masthead">
        <p className="catalog-masthead__kicker">Публичный обзор</p>
        <h2 className="catalog-masthead__title">Каталог решений</h2>
        <p className="catalog-masthead__lead">
          Направления внедрения на лендинге. Полный поиск, фильтры и запуск пилота — после авторизации в кабинете.
        </p>
        <a className="btn btn-primary catalog-masthead__cta" href="app/catalog.html">
          Перейти в каталог приложения (демо)
        </a>
      </header>

      <div className="catalog-fan" aria-label="Направления каталога">
        <ul className="catalog-fan__hand">
          {DIRECTIONS.map((dir, index) => (
            <li
              key={dir.id}
              className={`catalog-card catalog-card--${dir.id}`}
              style={{
                "--fan-tilt": `${dir.fan}deg`,
                "--card-hue": dir.hue,
                "--catalog-rise-delay": `${0.04 + index * 0.08}s`,
              }}
              tabIndex={0}
            >
              <span className="catalog-card__shine" aria-hidden="true" />
              <span className="catalog-card__icon-wrap">
                <DirectionIcon id={dir.id} />
              </span>
              <div className="catalog-card__body">
                <h3 className="catalog-card__title">{dir.title}</h3>
                <div className="catalog-card__summary-shell">
                  <p className="catalog-card__summary">
                    <span className="catalog-card__dash" aria-hidden="true">
                      —
                    </span>
                    {dir.summary}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="catalog-fan__hint">Наведите на направление, чтобы раскрыть описание</p>
      </div>
    </div>
    </div>
  );
}