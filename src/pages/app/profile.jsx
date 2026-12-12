import { useEffect, useRef, useState } from "react";
import "../../../executor/executor.css";
import TeamAvatar from "../../../executor/TeamAvatar.jsx";
import { PlatformSettingsPanel } from "../../components/PlatformSettingsPanel.jsx";
import { loadCustomerSettings, saveCustomerSettings } from "../../lib/platformSettings.js";
import { mountPage } from "../mountPage.jsx";
import { demoCustomerProfile } from "./customerProfileData.js";
import { WorkspaceLayout, WorkspaceMenuButton } from "./WorkspaceLayout.jsx";

function readView() {
  return window.location.hash === "#settings" ? "settings" : "profile";
}

function safeHostname(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function Tags({ values }) {
  if (!values.length) return <p className="text-muted">Не указаны</p>;
  return (
    <ul className="executor-tags">
      {values.map((value) => (
        <li key={value}>{value}</li>
      ))}
    </ul>
  );
}

function ProfileEditor({ profile, onClose, onSave }) {
  const [draft, setDraft] = useState(profile);
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog ref={dialog} className="executor-dialog" aria-labelledby="customer-profile-edit-title" onCancel={onClose}>
      <header className="executor-dialog-header">
        <h2 id="customer-profile-edit-title">Редактировать профиль</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
          ×
        </button>
      </header>
      <MotionFields draft={draft} setDraft={setDraft} />
      <footer className="executor-dialog-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Отмена
        </button>
        <button type="button" className="btn btn-primary" onClick={() => onSave(draft)}>
          Сохранить
        </button>
      </footer>
    </dialog>
  );
}

function MotionFields({ draft, setDraft }) {
  return (
    <div className="executor-stack">
      <div className="field">
        <label htmlFor="cp-name">ФИО</label>
        <input
          id="cp-name"
          className="input"
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="cp-role">Должность</label>
        <input
          id="cp-role"
          className="input"
          value={draft.role}
          onChange={(event) => setDraft({ ...draft, role: event.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="cp-company">Компания</label>
        <input
          id="cp-company"
          className="input"
          value={draft.company}
          onChange={(event) => setDraft({ ...draft, company: event.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="cp-desc">О команде и задачах</label>
        <textarea
          id="cp-desc"
          className="input"
          rows={4}
          value={draft.description}
          onChange={(event) => setDraft({ ...draft, description: event.target.value })}
        />
      </div>
    </div>
  );
}

function CustomerProfileView({ profile, onEdit }) {
  return (
    <div className="executor-profile-layout customer-profile-layout">
      <div className="executor-profile-person">
        <TeamAvatar name={profile.name} photo={profile.logo} />
        <h1>{profile.name}</h1>
        <p className="customer-profile-role">{profile.role}</p>
        <div className="executor-profile-meta customer-profile-meta">
          <p>{profile.company}</p>
          <p>{profile.city}</p>
          <p>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
          <p>{profile.phone}</p>
          {profile.site ? (
            <a href={profile.site} target="_blank" rel="noopener noreferrer">
              {safeHostname(profile.site)} ↗
            </a>
          ) : null}
        </div>
        <div className="executor-profile-actions">
          <button type="button" className="btn btn-primary" onClick={onEdit}>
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
            <span className="status status-info">{profile.status}</span>
            <p>{profile.description}</p>
          </div>
          <dl className="executor-stats executor-profile-experience customer-profile-stats">
            <div>
              <dt>Опыт и контекст</dt>
              <dd>{profile.experience}</dd>
            </div>
            <div>
              <dt>Пилоты в работе</dt>
              <dd>{profile.stats.pilots}</dd>
            </div>
            <div>
              <dt>В эскроу</dt>
              <dd>{profile.stats.escrow}</dd>
            </div>
            <div>
              <dt>Команда</dt>
              <dd>{profile.stats.team} чел.</dd>
            </div>
            <div>
              <dt>KPI на контроле</dt>
              <dd>{profile.stats.kpi}</dd>
            </div>
            <div>
              <dt>Диагностики</dt>
              <dd>{profile.stats.diagnostics}</dd>
            </div>
          </dl>
        </section>

        <div className="executor-grid">
          <section className="card card-pad executor-stack">
            <div className="executor-section-title">
              <h2>Приоритеты внедрения</h2>
            </div>
            <Tags values={profile.focusAreas} />
            <div className="executor-section-title">
              <h2>Отрасли</h2>
            </div>
            <Tags values={profile.industries} />
            <div className="executor-section-title">
              <h2>Подразделения</h2>
            </div>
            <Tags values={profile.departments} />
          </section>

          <section className="card card-pad executor-stack">
            <div className="executor-section-title">
              <h2>ИТ-ландшафт</h2>
            </div>
            <Tags values={profile.stack} />
            <MotionProjectsTitle />
            <ul className="customer-profile-projects">
              {profile.projects.map((project) => (
                <li key={project.id}>
                  <div>
                    <a href={project.href}>
                      <strong>{project.title}</strong>
                    </a>
                    <p>
                      {project.id} · {project.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-muted">
              Исполнителей в работе: <strong>{profile.stats.vendors}</strong> ·{" "}
              <a href="executors.html">Открыть список</a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function MotionProjectsTitle() {
  return (
    <div className="executor-section-line">
      <div>
        <h2>Текущие инициативы</h2>
        <p className="text-muted">Пилоты и диагностики рабочего пространства</p>
      </div>
    </div>
  );
}

function CustomerSettingsView({ settings, setSettings, onSave, dirty, saveState }) {
  return (
    <div className="card card-pad platform-settings-wrap">
      <header className="page-heading customer-settings-heading">
        <div>
          <h1>Настройки</h1>
          <p>Параметры аккаунта, уведомлений и интерфейса, как на корпоративных платформах.</p>
        </div>
        <a className="btn btn-secondary" href="#profile">
          К профилю
        </a>
      </header>
      <PlatformSettingsPanel
        role="customer"
        settings={settings}
        onChange={setSettings}
        onSave={onSave}
        dirty={dirty}
        saveState={saveState}
      />
    </div>
  );
}

function ProfilePage() {
  const [view, setView] = useState(readView);
  const [profile, setProfile] = useState(demoCustomerProfile);
  const [editorOpen, setEditorOpen] = useState(false);
  const [settings, setSettings] = useState(loadCustomerSettings);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(settings));
  const [saveState, setSaveState] = useState("idle");

  const dirty = JSON.stringify(settings) !== savedSnapshot;

  useEffect(() => {
    const onHash = () => setView(readView());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function handleSaveSettings() {
    setSaveState("saving");
    const payload = saveCustomerSettings(settings);
    setSettings(payload);
    setSavedSnapshot(JSON.stringify(payload));
    setSaveState("saved");
  }

  const title = view === "settings" ? "Настройки" : "Профиль";

  return (
    <WorkspaceLayout page="profile" className="customer-dashboard">
      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <ol className="breadcrumb">
              <li>
                <a href="overview.html">Кабинет</a>
              </li>
              {view === "settings" ? (
                <>
                  <li>
                    <a href="#profile">Профиль</a>
                  </li>
                  <li aria-current="page">
                    <h1>{title}</h1>
                  </li>
                </>
              ) : (
                <li aria-current="page">
                  <h1>{title}</h1>
                </li>
              )}
            </ol>
          </div>
        </header>

        <main className="app-content executor-content customer-profile-page">
          {view === "settings" ? (
            <CustomerSettingsView
              settings={settings}
              setSettings={setSettings}
              onSave={handleSaveSettings}
              dirty={dirty}
              saveState={saveState}
            />
          ) : (
            <>
              <header className="page-heading executor-page-heading">
                <div>
                  <p>
                    Карточка заказчика в платформе внедрения. <span className="demo-label">Демо-данные</span>
                  </p>
                </div>
              </header>
              <CustomerProfileView profile={profile} onEdit={() => setEditorOpen(true)} />
            </>
          )}
        </main>
      </div>

      {editorOpen ? (
        <ProfileEditor
          profile={profile}
          onClose={() => setEditorOpen(false)}
          onSave={(next) => {
            const parts = next.name.trim().split(/\s+/).filter(Boolean);
            const shortName =
              parts.length >= 2
                ? `${parts[0][0]}. ${parts[parts.length - 1][0]}.`
                : parts[0]?.slice(0, 2) ?? next.shortName;
            setProfile({ ...next, shortName });
            setEditorOpen(false);
          }}
        />
      ) : null}
    </WorkspaceLayout>
  );
}

mountPage(ProfilePage);