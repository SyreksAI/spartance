import { useEffect, useRef, useState } from "react";
import { initWorkspaceTheme } from "../src/lib/workspaceTheme.js";
import { createRoot } from "react-dom/client";
import logo from "../assets/impleo-logo.jpg";
import Editor from "./forms.jsx";
import { availability, levels, webUrl } from "./data.js";
import { Requests, Solutions } from "./Marketplace.jsx";
import "../css/workspace.css";
import { api } from "../src/lib/api.js";
import { useSellerWorkspace } from "./api.js";
import TeamAvatar from "./TeamAvatar.jsx";
import { ExecutorSettings } from "./ExecutorSettings.jsx";
import "./executor.css";

const menuPages = {
  profile: "Мой профиль",
  solutions: "Мои решения",
  requests: "Заявки покупателей",
  cases: "Мои кейсы",
};

const pages = { ...menuPages, skills: "Мои навыки", settings: "Настройки" };
const parentPages = { skills: "profile" };

const authStorageKey = "marshrut_auth";

function readPlatformAuth() {
  try {
    return JSON.parse(localStorage.getItem(authStorageKey));
  } catch {
    return null;
  }
}

function readPage() {
  const page = window.location.hash.slice(1);
  return Object.hasOwn(pages, page) ? page : "solutions";
}

function ExecutorAuthFooter({ profileName, settingsActive, onOpenSettings }) {
  const auth = readPlatformAuth();
  const who = auth?.displayName || auth?.email || profileName;

  return (
    <div className="sidebar-footer">
      <div className="sidebar-profile executor-sidebar-profile">
        {who ? <p className="sidebar-profile__name">{who}</p> : null}
        <p className="sidebar-profile__meta">Исполнитель</p>
        <a
          className="btn btn-secondary btn-sm sidebar-profile__settings"
          href="#settings"
          aria-current={settingsActive ? "page" : undefined}
          onClick={onOpenSettings}
        >
          Настройки
        </a>
      </div>
      {auth?.role === "executor" && who ? (
        <a className="auth-session-switch" href="../login.html?role=executor">
          Сменить роль
        </a>
      ) : null}
      <span className="demo-label">Демо-режим</span>
    </div>
  );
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

function Profile({ state, onEdit }) {
  const { profile, skills, cases } = state;
  const confirmedCount = cases.filter((item) => item.confirmed).length;
  const statusTone = ["status-success", "status-warning", ""][availability.indexOf(profile.availability)];
  const externalUrl = webUrl(profile.externalUrl);
  const rating = profile.rating.toLocaleString("ru-RU");

  return (
    <>
      <div className="executor-profile-layout">
        <div className="executor-profile-person">
          <TeamAvatar name={profile.name} photo={profile.logo} />
          <h1>{profile.name}</h1>
          <div className="executor-profile-meta">
            <p className="executor-rating" aria-label={`Демо-рейтинг ${rating} из 5`}>
              <span className="executor-stars" aria-hidden="true">
                ★★★★★
                <span style={{ width: `${profile.rating * 20}%` }}>★★★★★</span>
              </span>
              <strong>{rating} / 5</strong>
              <span className="demo-label">Демо</span>
            </p>
            <p>{profile.city ? `Город работы: ${profile.city}` : "Город работы не указан"}</p>
            {externalUrl && (
              <a href={externalUrl} target="_blank" rel="noopener noreferrer">{new URL(externalUrl).hostname} ↗</a>
            )}
          </div>
          <div className="executor-profile-actions">
            <button type="button" className="btn btn-primary" onClick={() => onEdit("profile")}>
              Редактировать профиль
            </button>
            <a className="btn btn-secondary" href="#settings">
              Настройки
            </a>
          </div>
        </div>
        <div className="executor-profile-details">
          <section className="card executor-profile">
            <div className="card-pad executor-identity">
              <span className={`status ${statusTone}`}>{profile.availability === availability[0] ? "Принимает заявки" : profile.availability}</span>
              <p>{profile.description}</p>
            </div>
            <dl className="executor-stats executor-profile-experience"><div><dt>Опыт работы</dt><dd>{profile.experience}</dd></div></dl>
          </section>
          <div className="executor-grid">
            <section className="card card-pad executor-stack">
              <div className="executor-section-title">
                <h2>Технологии</h2>
                <button type="button" className="icon-btn executor-edit-pencil" aria-label="Редактировать технологии"
                  title="Редактировать технологии" onClick={() => onEdit("technologies")}>✎</button>
              </div>
              <Tags values={profile.technologies} />
              <div className="executor-section-title">
                <h2>Отрасли</h2>
                <button type="button" className="icon-btn executor-edit-pencil" aria-label="Редактировать отрасли"
                  title="Редактировать отрасли" onClick={() => onEdit("industries")}>✎</button>
              </div>
              <Tags values={profile.industries} />
            </section>
            <section className="card card-pad executor-stack">
              <div className="executor-section-line">
                <div>
                  <h2>Навыки</h2>
                  <a href="#skills">Мои навыки ({skills.length})</a>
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

function Workspace() {
  const [page, setPage] = useState(readPage);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const menuCloseButton = useRef(null);
  const { state, busy, message, reload, update, importLegacy, decide, removeSolution, canImport } = useSellerWorkspace();
  const [editor, setEditor] = useState(null);
  const [requestAlert, setRequestAlert] = useState("");
  const newRequestCount = state?.requests?.filter((item) => item.status === "new").length ?? 0;

  useEffect(() => {
    function navigate() {
      setPage(readPage());
      setMenuOpen(false);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    initWorkspaceTheme();
  }, []);

  useEffect(() => {
    document.title = `${pages[page]} — Маршрут ИИ`;
  }, [page]);

  function closeMenu() {
    setMenuOpen(false);
    menuButton.current?.focus();
  }

  function openMenu() {
    setMenuOpen(true);
  }

  useEffect(() => {
    if (menuOpen) menuCloseButton.current?.focus();
  }, [menuOpen]);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 768px)");
    const direction = menuOpen ? -1 : 1;
    const minDistance = 52;
    const maxVerticalDrift = 24;
    const maxDuration = 650;
    let gesture = null;

    function start(event) {
      gesture = null;
      const touch = event.touches[0];
      if (!mobile.matches || event.touches.length !== 1) return;

      gesture = { id: touch.identifier, x: touch.clientX, y: touch.clientY, startedAt: event.timeStamp };
    }

    function move(event) {
      if (!gesture) return;
      const touch = event.touches[0];
      if (event.touches.length !== 1 || touch.identifier !== gesture.id) {
        gesture = null;
        return;
      }

      const dx = (touch.clientX - gesture.x) * direction;
      const dy = Math.abs(touch.clientY - gesture.y);
      if (dx < -8 || dy > maxVerticalDrift || (dy > 12 && dy >= dx)) gesture = null;
    }

    function end(event) {
      if (!gesture) return;
      const start = gesture;
      gesture = null;
      const touch = Array.from(event.changedTouches).find((item) => item.identifier === start.id);
      if (!touch || event.touches.length !== 0 || !mobile.matches) return;

      const dx = (touch.clientX - start.x) * direction;
      const dy = Math.abs(touch.clientY - start.y);
      if (dx >= minDistance && dy <= maxVerticalDrift && dx >= 2 * dy && event.timeStamp - start.startedAt <= maxDuration) {
        setMenuOpen(!menuOpen);
        if (menuOpen) menuButton.current?.focus();
      }
    }

    function cancel() {
      gesture = null;
    }

    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    window.addEventListener("touchcancel", cancel, { passive: true });
    return () => {
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", end);
      window.removeEventListener("touchcancel", cancel);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (page !== "settings" && (!state || page === "requests")) reload();
  }, [page]);

  useEffect(() => {
    if (page === "requests") setRequestAlert("");
  }, [page]);

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const { newRequests } = await api("/api/executor/notifications");
        if (cancelled || typeof newRequests !== "number") return;
        if (newRequests > 0 && page !== "requests") {
          setRequestAlert(
            newRequests === 1
              ? "Поступила новая заявка от заказчика."
              : `Новых заявок: ${newRequests}. Откройте раздел «Заявки покупателей».`,
          );
        } else if (newRequests === 0) {
          setRequestAlert("");
        }
        if (newRequests > newRequestCount && page !== "requests") {
          reload();
        }
      } catch {
        // Polling is best-effort in demo mode.
      }
    }
    poll();
    const timer = window.setInterval(poll, 20000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [page, newRequestCount]);

  const settingsLink = (
    <a className="nav-link" href="#settings" aria-current={page === "settings" ? "page" : undefined}
      onClick={() => { if (menuOpen) closeMenu(); }}>Настройки</a>
  );

  return (
    <div className="app-shell executor-shell">
      <aside className="sidebar executor-sidebar" onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          closeMenu();
        }
      }}>
        <div className="sidebar-brand">
          <img className="brand-logo" src={logo} alt="Impleo" />
          <button type="button" className="icon-btn executor-menu-toggle" ref={menuButton}
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            aria-controls="executor-navigation" aria-expanded={menuOpen}
            onClick={menuOpen ? closeMenu : openMenu}>
            <span className="executor-menu-icon" aria-hidden="true"><span /><span /><span /></span>
          </button>
        </div>
        <button type="button" className="executor-menu-backdrop" aria-hidden="true" tabIndex={-1}
          data-open={menuOpen} onClick={closeMenu} />
        <nav id="executor-navigation" className="sidebar-nav" aria-label="Кабинет исполнителя" data-open={menuOpen}>
          <div className="executor-drawer-header">
            <span>Кабинет исполнителя</span>
            <button type="button" className="icon-btn" ref={menuCloseButton}
              aria-label="Закрыть меню" onClick={closeMenu}>×</button>
          </div>
          <p className="nav-group-label">Кабинет исполнителя</p>
          {Object.entries(menuPages).map(([id, title]) => (
            <a className="nav-link" href={`#${id}`} key={id} aria-current={(parentPages[page] ?? page) === id ? "page" : undefined}
              onClick={() => {
                if (menuOpen) closeMenu();
              }}>
              <span>{title}</span>
              {id === "requests" && newRequestCount > 0 ? (
                <span className="executor-nav-badge" aria-label={`Новых заявок: ${newRequestCount}`}>
                  {newRequestCount}
                </span>
              ) : null}
            </a>
          ))}
          <div className="executor-drawer-settings">{settingsLink}</div>
        </nav>
        <ExecutorAuthFooter
          profileName={state?.profile?.name}
          settingsActive={page === "settings"}
          onOpenSettings={() => {
            if (menuOpen) closeMenu();
          }}
        />
      </aside>
      <div className="app-main">
        <header className="app-header">
          <ol className="breadcrumb">
            <li>Кабинет исполнителя</li>
            <li aria-current="page">{pages[page]}</li>
          </ol>
        </header>
        <main className="app-content executor-content" aria-busy={busy}>
          {requestAlert && page !== "requests" ? (
            <div className="executor-request-alert executor-request-alert--global" role="status">
              <p>{requestAlert}</p>
              <a className="btn btn-primary btn-sm" href="#requests">Открыть заявки</a>
            </div>
          ) : null}
          {!state && page !== "settings" && (
            <div className="card card-pad executor-stack">
              <h1>{message ? "Данные кабинета недоступны" : "Загрузка кабинета…"}</h1>
              {message && !busy && <button type="button" className="btn btn-secondary" onClick={reload}>Повторить загрузку</button>}
            </div>
          )}
          {canImport && page !== "settings" && (
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={importLegacy}>Импортировать данные из браузера</button>
          )}
          {state && page === "solutions" && <Solutions solutions={state.solutions} busy={busy} onDelete={removeSolution}
            onChange={(solutions, message) => update({ ...state, solutions }, message)} />}
          {state && page === "requests" && <Requests requests={state.requests} busy={busy} onDecision={decide} onRefresh={reload} />}
          {state && page === "profile" && <Profile state={state} onEdit={setEditor} />}
          {state && page === "skills" && <Skills state={state} onEdit={setEditor} onChange={update} />}
          {state && page === "cases" && <Cases cases={state.cases} onEdit={setEditor} />}
          {page === "settings" && (
            <ExecutorSettings
              workspace={state}
              busy={busy}
              onSavePreferences={(preferences) => {
                if (!state) return Promise.resolve(true);
                return update({ ...state, preferences }, "Настройки сохранены");
              }}
            />
          )}
          {page !== "settings" && <div className="executor-feedback" role="status">{message}</div>}
        </main>
      </div>
      {editor && <Editor kind={editor} state={state} onClose={() => setEditor(null)} busy={busy} message={message} onSave={async (next, confirmation) => {
        if (await update(next, confirmation)) setEditor(null);
      }} />}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Workspace />);
