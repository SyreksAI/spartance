import { useState } from "react";
import { changePasswordWithApi } from "../lib/platformSettings.js";
import { setWorkspaceTone } from "../lib/workspaceTheme.js";

const SECTIONS = {
  customer: [
    { id: "account", label: "Аккаунт" },
    { id: "notifications", label: "Уведомления" },
    { id: "appearance", label: "Интерфейс" },
    { id: "security", label: "Безопасность" },
    { id: "privacy", label: "Конфиденциальность" },
  ],
  executor: [
    { id: "account", label: "Аккаунт" },
    { id: "notifications", label: "Уведомления" },
    { id: "appearance", label: "Интерфейс" },
    { id: "catalog", label: "Каталог" },
    { id: "security", label: "Безопасность" },
  ],
};

const TIMEZONES = ["Europe/Moscow", "Europe/Kaliningrad", "Asia/Yekaterinburg", "Asia/Novosibirsk", "UTC"];
const LOCALES = [
  { value: "ru-RU", label: "Русский" },
  { value: "en-US", label: "English" },
];

function Toggle({ label, description, checked, onChange }) {
  return (
    <label className="settings-toggle">
      <span className="settings-toggle__text">
        <span className="settings-toggle__label">{label}</span>
        {description ? <span className="settings-toggle__desc">{description}</span> : null}
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

function ChannelToggles({ channels, onChange }) {
  return (
    <div className="settings-channel-row">
      <Toggle label="Email" checked={channels.email} onChange={(value) => onChange({ ...channels, email: value })} />
      <Toggle label="В кабинете" checked={channels.inApp} onChange={(value) => onChange({ ...channels, inApp: value })} />
      {"push" in channels ? (
        <Toggle label="Push" checked={channels.push} onChange={(value) => onChange({ ...channels, push: value })} />
      ) : null}
    </div>
  );
}

function SecuritySection({ role, settings, patch, onNotice }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  async function submitPassword(event) {
    event.preventDefault();
    if (next.length < 8) {
      onNotice("Новый пароль: минимум 8 символов.", "error");
      return;
    }
    if (next !== confirm) {
      onNotice("Пароли не совпадают.", "error");
      return;
    }
    setBusy(true);
    try {
      await changePasswordWithApi({ currentPassword: current, newPassword: next });
      onNotice("Пароль обновлён.", "success");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (error) {
      onNotice(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <MotionSecurity
      role={role}
      twoFactor={settings.security.twoFactorEnabled}
      setTwoFactor={(value) => patch("security.twoFactorEnabled", value)}
      current={current}
      setCurrent={setCurrent}
      next={next}
      setNext={setNext}
      confirm={confirm}
      setConfirm={setConfirm}
      busy={busy}
      onSubmit={submitPassword}
    />
  );
}

function MotionSecurity(props) {
  const {
    role, twoFactor, setTwoFactor, current, setCurrent, next, setNext, confirm, setConfirm, busy, onSubmit,
  } = props;
  return (
    <div className="settings-section-stack">
      <h2>Безопасность</h2>
      <p className="text-muted">Смена пароля и дополнительная защита аккаунта {role === "executor" ? "исполнителя" : "заказчика"}.</p>
      <form className="settings-form" onSubmit={onSubmit}>
        <MotionPasswordFields
          current={current}
          setCurrent={setCurrent}
          next={next}
          setNext={setNext}
          confirm={confirm}
          setConfirm={setConfirm}
        />
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Сохранение…" : "Обновить пароль"}
        </button>
      </form>
      <Toggle
        label="Двухфакторная аутентификация (2FA)"
        description="Дополнительный код при входе. В демо переключатель сохраняется локально."
        checked={twoFactor}
        onChange={setTwoFactor}
      />
      <div className="card card-pad settings-sessions">
        <h3>Активные сессии</h3>
        <ul className="settings-sessions__list">
          <li><strong>Текущее устройство</strong><span>Windows · сейчас</span></li>
          <li><strong>Chrome · Москва</strong><span>2 дня назад</span></li>
        </ul>
        <button type="button" className="btn btn-secondary btn-sm">Завершить другие сессии</button>
      </div>
    </div>
  );
}

function MotionPasswordFields({ current, setCurrent, next, setNext, confirm, setConfirm }) {
  return (
    <>
      <div className="field">
        <label htmlFor="pwd-current">Текущий пароль</label>
        <input id="pwd-current" type="password" className="input" autoComplete="current-password" value={current}
          onChange={(event) => setCurrent(event.target.value)} required />
      </div>
      <div className="field">
        <label htmlFor="pwd-new">Новый пароль</label>
        <input id="pwd-new" type="password" className="input" autoComplete="new-password" value={next}
          onChange={(event) => setNext(event.target.value)} minLength={8} required />
      </div>
      <div className="field">
        <label htmlFor="pwd-confirm">Подтверждение</label>
        <input id="pwd-confirm" type="password" className="input" autoComplete="new-password" value={confirm}
          onChange={(event) => setConfirm(event.target.value)} minLength={8} required />
      </div>
    </>
  );
}

export function PlatformSettingsPanel({ role, settings, onChange, onSave, dirty, saveState }) {
  const sections = SECTIONS[role];
  const [active, setActive] = useState(sections[0].id);
  const [notice, setNotice] = useState(null);

  function patch(path, value) {
    if (path === "appearance.themeTone") {
      setWorkspaceTone(value);
    }
    onChange((current) => {
      const next = typeof structuredClone === "function"
        ? structuredClone(current)
        : JSON.parse(JSON.stringify(current));
      const keys = path.split(".");
      let cursor = next;
      for (let index = 0; index < keys.length - 1; index += 1) {
        cursor = cursor[keys[index]];
      }
      cursor[keys[keys.length - 1]] = value;
      return next;
    });
  }

  function notify(message, tone = "info") {
    setNotice({ message, tone });
  }

  function renderSectionBody() {
    if (active === "account") {
      return <MotionAccount settings={settings} patch={patch} role={role} />;
    }
    if (active === "notifications") {
      return <MotionNotifications settings={settings} patch={patch} role={role} />;
    }
    if (active === "appearance") {
      return <MotionAppearance settings={settings} patch={patch} />;
    }
    if (active === "privacy") {
      return <MotionPrivacy settings={settings} patch={patch} />;
    }
    if (active === "catalog") {
      return <MotionCatalog settings={settings} patch={patch} />;
    }
    if (active === "security") {
      return <SecuritySection role={role} settings={settings} patch={patch} onNotice={notify} />;
    }
    return null;
  }

  return (
    <div className="platform-settings">
      <aside className="platform-settings__nav" aria-label="Разделы настроек">
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            className={`platform-settings__nav-btn${active === section.id ? " is-active" : ""}`}
            aria-current={active === section.id ? "true" : undefined}
            onClick={() => setActive(section.id)}
          >
            {section.label}
          </button>
        ))}
      </aside>
      <div className="platform-settings__main" key={active}>
        {notice ? (
          <p className={`settings-notice settings-notice--${notice.tone}`} role="status">{notice.message}</p>
        ) : null}
        {renderSectionBody()}
      </div>
      <footer className="platform-settings__footer">
        <p className="platform-settings__status" role="status">
          {saveState === "saved" ? "Все изменения сохранены" : dirty ? "Есть несохранённые изменения" : "Готово к сохранению"}
        </p>
        <button type="button" className="btn btn-primary" disabled={!dirty || saveState === "saving"} onClick={onSave}>
          {saveState === "saving" ? "Сохранение…" : "Сохранить изменения"}
        </button>
      </footer>
    </div>
  );
}

function MotionAccount({ settings, patch, role }) {
  return (
    <div className="settings-section-stack">
      <h2>Аккаунт</h2>
      <div className="field">
        <label htmlFor="set-locale">Язык интерфейса</label>
        <select id="set-locale" className="select" value={settings.account.locale}
          onChange={(event) => patch("account.locale", event.target.value)}>
          {LOCALES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="set-tz">Часовой пояс</label>
        <select id="set-tz" className="select" value={settings.account.timezone}
          onChange={(event) => patch("account.timezone", event.target.value)}>
          {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="set-date">Формат даты</label>
        <select id="set-date" className="select" value={settings.account.dateFormat}
          onChange={(event) => patch("account.dateFormat", event.target.value)}>
          <option value="DD.MM.YYYY">ДД.ММ.ГГГГ</option>
          <option value="YYYY-MM-DD">ГГГГ-ММ-ДД</option>
        </select>
      </div>
      {role === "customer" ? (
        <div className="field">
          <label htmlFor="set-org">Название компании в интерфейсе</label>
          <input id="set-org" className="input" value={settings.workspace.orgDisplayName}
            onChange={(event) => patch("workspace.orgDisplayName", event.target.value)} />
        </div>
      ) : null}
    </div>
  );
}

function MotionNotifications({ settings, patch, role }) {
  const events = settings.notifications.events;
  const eventList = role === "customer"
    ? [
        ["kpi", "Изменения KPI"],
        ["pilotStatus", "Статусы пилотов"],
        ["escrow", "Эскроу и платежи"],
        ["diagnostics", "Диагностика и ТЗ"],
        ["tasks", "Задачи и дедлайны"],
        ["weeklyReport", "Еженедельная сводка"],
        ["marketing", "Новости продукта"],
      ]
    : [
        ["newRequest", "Новые заявки покупателей"],
        ["requestReminder", "Напоминания по заявкам"],
        ["solutionPublished", "Публикация решений"],
        ["catalogViews", "Просмотры в каталоге"],
      ];

  return (
    <div className="settings-section-stack">
      <h2>Уведомления</h2>
      <p className="text-muted">Каналы доставки и типы событий.</p>
      <ChannelToggles channels={settings.notifications.channels}
        onChange={(value) => patch("notifications.channels", value)} />
      <div className="field">
        <label htmlFor="set-digest">Частота сводок</label>
        <select id="set-digest" className="select" value={settings.notifications.digest}
          onChange={(event) => patch("notifications.digest", event.target.value)}>
          <option value="instant">Сразу</option>
          <option value="daily">Раз в день</option>
          <option value="weekly">Раз в неделю</option>
        </select>
      </div>
      <MotionEventToggles eventList={eventList} events={events} patch={patch} />
    </div>
  );
}

function MotionEventToggles({ eventList, events, patch }) {
  return (
    <MotionEventList>
      {eventList.map(([key, label]) => (
        <Toggle key={key} label={label} checked={events[key]}
          onChange={(value) => patch("notifications.events", { ...events, [key]: value })} />
      ))}
    </MotionEventList>
  );
}

function MotionEventList({ children }) {
  return <MotionWrap className="settings-event-list">{children}</MotionWrap>;
}

function MotionWrap({ className, children }) {
  return <div className={className}>{children}</div>;
}

function MotionAppearance({ settings, patch }) {
  const tone = settings.appearance.themeTone;
  return (
    <div className="settings-section-stack">
      <h2>Интерфейс</h2>
      <p className="text-muted">Тон фона между светлой и тёмной темой.</p>
      <div className="customer-theme-slider">
        <span aria-hidden="true">Светлая</span>
        <input type="range" min="0" max="100" value={tone} aria-valuenow={tone}
          aria-label="Тон фона"
          onChange={(event) => patch("appearance.themeTone", Number(event.target.value))} />
        <span aria-hidden="true">Тёмная</span>
      </div>
      <p className="customer-theme-value" role="status">Текущий тон: {tone}%</p>
      <div className="customer-theme-presets">
        {[0, 50, 100].map((value) => (
          <button key={value} type="button" className="btn btn-ghost btn-sm"
            onClick={() => patch("appearance.themeTone", value)}>
            {value === 0 ? "Светлая" : value === 50 ? "Средняя" : "Тёмная"}
          </button>
        ))}
      </div>
      <Toggle label="Компактная плотность интерфейса" checked={settings.appearance.compactUI}
        onChange={(value) => patch("appearance.compactUI", value)} />
      <Toggle label="Уменьшить анимации" checked={settings.appearance.reduceMotion}
        onChange={(value) => {
          patch("appearance.reduceMotion", value);
          document.documentElement.classList.toggle("reduce-motion", value);
        }} />
    </div>
  );
}

function MotionPrivacy({ settings, patch }) {
  return (
    <MotionPrivacySection settings={settings} patch={patch} />
  );
}

function MotionPrivacySection({ settings, patch }) {
  return (
    <MotionPrivacyStack>
      <MotionPrivacyHeading />
      <MotionPrivacyToggles settings={settings} patch={patch} />
      <MotionPrivacyActions />
    </MotionPrivacyStack>
  );
}

function MotionPrivacyStack({ children }) {
  return <div className="settings-section-stack">{children}</div>;
}

function MotionPrivacyHeading() {
  return (
    <>
      <h2>Конфиденциальность</h2>
      <p className="text-muted">Управление данными рабочего пространства.</p>
    </>
  );
}

function MotionPrivacyToggles({ settings, patch }) {
  return (
    <>
      <Toggle label="Анонимная аналитика продукта" checked={settings.privacy.productAnalytics}
        onChange={(value) => patch("privacy.productAnalytics", value)} />
      <Toggle label="Участие в отраслевых бенчмарках" checked={settings.privacy.shareBenchmarks}
        onChange={(value) => patch("privacy.shareBenchmarks", value)} />
    </>
  );
}

function MotionPrivacyActions() {
  return (
    <div className="settings-privacy-actions">
      <button type="button" className="btn btn-secondary">Скачать мои данные (JSON)</button>
      <button type="button" className="btn btn-ghost">Запросить удаление аккаунта</button>
    </div>
  );
}

function MotionCatalog({ settings, patch }) {
  return (
    <div className="settings-section-stack">
      <h2>Публичный каталог</h2>
      <Toggle label="Авто-отклонение подозрительных заявок" checked={settings.catalog.autoDeclineSpam}
        onChange={(value) => patch("catalog.autoDeclineSpam", value)} />
      <Toggle label="Показывать телефон в карточке заявки" checked={settings.catalog.showPhoneInRequests}
        onChange={(value) => patch("catalog.showPhoneInRequests", value)} />
      <Toggle label="Публиковать новые решения по умолчанию" checked={settings.catalog.defaultPublished}
        onChange={(value) => patch("catalog.defaultPublished", value)} />
    </div>
  );
}