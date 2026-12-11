import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import logo from "../assets/impleo-logo.jpg";
import Editor, { IndustryPicker } from "./forms.jsx";
import { availability, initialState, levels, webUrl } from "./data.js";
import "../css/workspace.css";
import "./executor.css";

const pages = {
  home: "Главная",
  skills: "Профиль и компетенции",
  tasks: "Подходящие задачи",
  responses: "Мои отклики",
  pilots: "Активные пилоты",
  team: "Наставник и команда",
  cases: "Мои кейсы",
  messages: "Сообщения",
  notifications: "Уведомления",
  profile: "Профиль",
};

const emptyPages = {
  tasks: ["Подбор задач по навыкам, технологиям и отраслям из профиля.", "Подходящих задач пока нет", "Проверить компетенции", "skills"],
  responses: ["Статусы откликов на задачи заказчиков.", "Откликов пока нет", "Посмотреть задачи", "tasks"],
  pilots: ["Согласованные пилоты и их текущие этапы.", "Активных пилотов пока нет", "Посмотреть отклики", "responses"],
  team: ["Участники команды и наставник для совместных пилотов.", "Команда и наставник пока не указаны"],
  messages: ["Переписка с заказчиками и участниками команды.", "Сообщений пока нет"],
  notifications: ["Новые приглашения, изменения по откликам и приёмке пилотов.", "Уведомлений пока нет"],
};

const storageKey = "marshrut-ai.executor.v1";
const currency = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

function readPage() {
  const page = window.location.hash.slice(1);
  return Object.hasOwn(pages, page) ? page : "home";
}

function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.profile && Array.isArray(saved.skills) && Array.isArray(saved.cases)) return saved;
  } catch {
    // Use the sample workspace if browser storage is unavailable.
  }
  return initialState;
}

function Tags({ values }) {
  if (!values.length) return <p className="text-muted">Не указаны</p>;
  return (
    <ul className="executor-tags">
      {values.map((value) => <li key={value}>{value}</li>)}
    </ul>
  );
}

function PageHeading({ title, description, children }) {
  return (
    <header className="page-heading executor-page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </header>
  );
}

function TeamAvatar({ name, url }) {
  const [failed, setFailed] = useState(false);
  const initials = name.trim().split(/\s+/).slice(0, 2)
    .map((part) => part.replace(/^[«"“]+/, "").slice(0, 1)).join("").toUpperCase();
  return (
    <div className="executor-avatar" aria-hidden="true">
      {url && !failed ? <img src={url} alt="" onError={() => setFailed(true)} /> : initials}
    </div>
  );
}

function Profile({ state, onEdit }) {
  const { profile, skills, cases } = state;
  const confirmedCount = cases.filter((item) => item.confirmed).length;
  const statusTone = ["status-success", "status-warning", ""][availability.indexOf(profile.availability)];
  const profileLogo = webUrl(profile.logo);

  return (
    <>
      <div className="executor-profile-layout">
        <div className="executor-profile-person">
          <TeamAvatar key={profileLogo} name={profile.name} url={profileLogo} />
          <h1>{profile.name}</h1>
        </div>
        <div className="executor-profile-details">
          <section className="card executor-profile">
            <div className="card-pad executor-identity">
              <div className="executor-profile-actions">
                <span className={`status ${statusTone}`}>{profile.availability}</span>
                <button type="button" className="btn btn-primary" onClick={() => onEdit("profile")}>
                  Редактировать профиль
                </button>
              </div>
              <p>{profile.description}</p>
            </div>
            <dl className="executor-stats">
              <div><dt>Опыт работы</dt><dd>{profile.experience}</dd></div>
              <div><dt>Стоимость пилота</dt><dd>{currency.format(profile.price)}</dd></div>
              <div><dt>Срок выполнения</dt><dd>{profile.duration}</dd></div>
              <div>
                <dt>Рейтинг <span className="demo-label">Демо</span></dt>
                <dd>{profile.rating.toLocaleString("ru-RU")} <span className="text-muted">/ 5</span></dd>
              </div>
            </dl>
          </section>
          <div className="executor-grid">
            <section className="card card-pad executor-stack">
              <h2>Технологии</h2>
              <Tags values={profile.technologies} />
              <h2>Отрасли</h2>
              <Tags values={profile.industries} />
            </section>
            <section className="card card-pad executor-stack">
              <div className="executor-section-line">
                <div>
                  <h2>Навыки</h2>
                  <a href="#skills">Профиль и компетенции ({skills.length})</a>
                </div>
                <button type="button" className="btn btn-secondary" onClick={() => onEdit("skill")}>Добавить навык</button>
              </div>
              <div className="executor-section-line">
                <div>
                  <h2>Кейсы</h2>
                  <a href="#cases">Мои кейсы ({cases.length})</a>
                  <p>Подтверждено заказчиком: {confirmedCount}</p>
                </div>
                <button type="button" className="btn btn-secondary" onClick={() => onEdit("case")}>Добавить кейс</button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

function Skills({ state, onEdit, onChange }) {
  function saveIndustries(event) {
    event.preventDefault();
    const industries = new FormData(event.currentTarget).getAll("industries");
    onChange({ ...state, profile: { ...state.profile, industries } }, "Отрасли сохранены");
  }

  function setLevel(name, level) {
    const skills = state.skills.map((skill) => skill.name === name ? { ...skill, level } : skill);
    onChange({ ...state, skills }, "Уровень навыка обновлён");
  }

  function removeSkill(name) {
    const skills = state.skills.filter((skill) => skill.name !== name);
    onChange({ ...state, skills }, "Навык удалён");
  }

  return (
    <>
      <PageHeading title={pages.skills} description="Укажите, какие задачи вы готовы взять и на каком уровне владеете навыками.">
        <button type="button" className="btn btn-primary" onClick={() => onEdit("skill")}>Добавить навык</button>
      </PageHeading>
      <div className="executor-skills-layout">
        <section className="card card-pad executor-stack">
          <h2>Компетенции</h2>
          {state.skills.length ? (
            <ul className="executor-skill-list">
              {state.skills.map(({ name, level }) => (
                <li className="executor-skill" key={name}>
                  <strong>{name}</strong>
                  <select className="select" value={level} aria-label={`Уровень навыка «${name}»`}
                    onChange={(event) => setLevel(name, event.target.value)}>
                    {levels.map((value) => <option key={value}>{value}</option>)}
                  </select>
                  <button type="button" className="btn btn-ghost" aria-label={`Удалить навык «${name}»`}
                    onClick={() => removeSkill(name)}>Удалить</button>
                </li>
              ))}
            </ul>
          ) : <p>Добавьте первый навык, чтобы заполнить профиль.</p>}
        </section>
        <form className="card card-pad executor-stack executor-industry-card" onSubmit={saveIndustries}>
          <IndustryPicker selected={state.profile.industries} />
          <button className="btn btn-secondary">Сохранить отрасли</button>
        </form>
      </div>
    </>
  );
}

function CaseCard({ item }) {
  const image = webUrl(item.image);
  const link = webUrl(item.link);
  return (
    <article className="card card-pad executor-stack executor-case">
      <header className="executor-case-header">
        <div>
          {item.id === "demo-store-bot" && <p className="demo-label">Демо-кейс</p>}
          <h2>{item.title}</h2>
        </div>
        <span className={`status ${item.confirmed ? "status-success" : "status-warning"}`}>
          {item.confirmed ? "Подтверждён заказчиком" : "Не подтверждён"}
        </span>
      </header>
      <dl className="executor-case-details">
        <div><dt>Проблема клиента</dt><dd>{item.problem}</dd></div>
        <div><dt>Что сделали</dt><dd>{item.work}</dd></div>
        <div><dt>Технологии</dt><dd><Tags values={item.technologies} /></dd></div>
        <div><dt>Результат</dt><dd>{item.result}</dd></div>
      </dl>
      <div className="executor-evidence">
        <p>Подтверждающие цифры</p>
        <strong>{item.metrics}</strong>
      </div>
      {image && <img src={image} alt={`Материалы проекта «${item.title}»`} className="executor-case-image" loading="lazy" />}
      {link && <a href={link} target="_blank" rel="noopener noreferrer">Открыть материалы проекта ↗</a>}
    </article>
  );
}

function Cases({ cases, onEdit }) {
  return (
    <>
      <PageHeading title={pages.cases} description="Выполненные проекты, результаты и подтверждения заказчиков.">
        <button type="button" className="btn btn-primary" onClick={() => onEdit("case")}>Добавить кейс</button>
      </PageHeading>
      <div className="executor-stack">
        {cases.map((item) => <CaseCard item={item} key={item.id} />)}
      </div>
    </>
  );
}

function Home({ state }) {
  const confirmedCount = state.cases.filter((item) => item.confirmed).length;

  return (
    <>
      <PageHeading title={pages.home} description={state.profile.name}>
        <a className="btn btn-primary" href="#tasks">Посмотреть задачи</a>
      </PageHeading>
      <div className="executor-grid">
        <section className="card card-pad executor-stack">
          <h2>Профиль и компетенции</h2>
          <p>Навыков в профиле: {state.skills.length}</p>
          <a href="#skills">Открыть компетенции</a>
        </section>
        <section className="card card-pad executor-stack">
          <h2>Мои кейсы</h2>
          <p>Подтверждено заказчиком: {confirmedCount} из {state.cases.length}</p>
          <a href="#cases">Открыть кейсы</a>
        </section>
      </div>
    </>
  );
}

function EmptyPage({ page }) {
  const [description, emptyTitle, linkLabel, linkPage] = emptyPages[page];

  return (
    <>
      <PageHeading title={pages[page]} description={description} />
      <section className="card card-pad executor-stack">
        <h2>{emptyTitle}</h2>
        {linkPage && <a href={`#${linkPage}`}>{linkLabel}</a>}
      </section>
    </>
  );
}

function Workspace() {
  const [page, setPage] = useState(readPage);
  const [state, setState] = useState(readState);
  const [editor, setEditor] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    function navigate() {
      setPage(readPage());
      setMessage("");
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    document.title = `${pages[page]} — Маршрут ИИ`;
  }, [page]);

  function update(next, confirmation) {
    setState(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setMessage(confirmation);
    } catch {
      setMessage("Изменения действуют до обновления страницы. Хранилище браузера недоступно.");
    }
  }

  return (
    <div className="app-shell executor-shell">
      <aside className="sidebar executor-sidebar">
        <div className="sidebar-brand"><img className="brand-logo" src={logo} alt="Impleo" /></div>
        <nav className="sidebar-nav" aria-label="Кабинет исполнителя">
          <p className="nav-group-label">Кабинет исполнителя</p>
          {Object.entries(pages).map(([id, title]) => (
            <a className="nav-link" href={`#${id}`} key={id} aria-current={page === id ? "page" : undefined}>{title}</a>
          ))}
        </nav>
        <div className="sidebar-footer"><span className="demo-label">Демо-режим</span></div>
      </aside>
      <div className="app-main">
        <header className="app-header">
          <ol className="breadcrumb">
            <li>Кабинет исполнителя</li>
            <li aria-current="page">{pages[page]}</li>
          </ol>
        </header>
        <main className="app-content executor-content">
          {page === "home" && <Home state={state} />}
          {Object.hasOwn(emptyPages, page) && <EmptyPage page={page} />}
          {page === "profile" && <Profile state={state} onEdit={setEditor} />}
          {page === "skills" && <Skills state={state} onEdit={setEditor} onChange={update} />}
          {page === "cases" && <Cases cases={state.cases} onEdit={setEditor} />}
          <div className="executor-feedback" role="status">{message}</div>
        </main>
      </div>
      {editor && <Editor kind={editor} state={state} onClose={() => setEditor(null)} onSave={(next, confirmation) => {
        update(next, confirmation);
        setEditor(null);
      }} />}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Workspace />);
