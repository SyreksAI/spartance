import { createContext, useContext, useEffect, useRef, useState } from "react";
import logo from "../../../assets/impleo-logo.jpg";
import "../../../css/workspace.css";
import { initWorkspaceTheme } from "../../lib/workspaceTheme.js";

const MenuContext = createContext(null);
const sections = [
  ["Рабочая область", [
    ["overview", "Кабинет заказчика"], ["diagnost", "AI-диагностика"], ["tasks", "Мои задачи"],
    ["catalog", "Каталог решений"], ["executors", "Исполнители"], ["pilots", "Пилотные проекты"],
  ]],
  ["Аналитика", [["analytics", "KPI и отчёты"]]],
  ["Аккаунт", [["profile", "Профиль"]]],
];

export function WorkspaceProfileActions() {
  return (
    <div className="workspace-profile-actions">
      <span className="workspace-profile-actions__who">А. Петров</span>
      <a className="btn btn-secondary btn-sm" href="profile.html">
        Профиль
      </a>
    </div>
  );
}

export function WorkspaceMenuButton() {
  const { open, setOpen, toggle } = useContext(MenuContext);
  return (
    <button ref={toggle} type="button" className="icon-btn mobile-nav-toggle" aria-label="Меню"
      aria-controls="workspace-nav" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
      <svg className="i-20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
    </button>
  );
}

export function WorkspaceLayout({ page, className = "", children }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const sidebar = useRef(null);

  function close() {
    setOpen(false);
    toggle.current?.focus();
  }

  useEffect(() => {
    initWorkspaceTheme();
  }, []);

  useEffect(() => {
    if (open) sidebar.current?.querySelector('[aria-current="page"]')?.focus();
  }, [open]);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 768px)");
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let start;

    mobile.addEventListener("change", () => setOpen(false), options);
    document.addEventListener("touchstart", (event) => {
      start = mobile.matches && event.touches.length === 1 ? event.touches[0] : null;
    }, { ...options, passive: true });
    document.addEventListener("touchcancel", () => { start = null; }, options);
    document.addEventListener("touchend", (event) => {
      const touch = event.changedTouches[0];
      if (!start || !mobile.matches || event.changedTouches.length !== 1) {
        start = null;
        return;
      }
      const dx = touch.clientX - start.clientX;
      const dy = Math.abs(touch.clientY - start.clientY);
      start = null;
      if (Math.abs(dx) >= 64 && Math.abs(dx) > dy * 1.35) {
        if (dx > 0) setOpen(true);
        else if (open) close();
      }
    }, { ...options, passive: true });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && open) close();
    }, options);
    return () => controller.abort();
  }, [open]);

  return (
    <MenuContext.Provider value={{ open, setOpen, toggle }}>
      <div className={`app-shell ${className}`.trim()}>
        <aside className={`sidebar${open ? " is-open" : ""}`} id="workspace-nav" ref={sidebar}>
          <a className="sidebar-brand" href="../index.html">
            <img className="brand-logo" src={logo} alt="impleo" width="148" height="38" decoding="async" />
          </a>
          <nav className="sidebar-nav" aria-label="Приложение">
            {sections.map(([heading, links]) => (
              <div key={heading}>
                <p className="nav-group-label">{heading}</p>
                {links.map(([id, title]) => (
                  <a key={id} className="nav-link" href={`${id}.html`}
                    aria-current={page === id ? "page" : undefined} onClick={() => setOpen(false)}>{title}</a>
                ))}
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div className="sidebar-profile">
              <p className="sidebar-profile__name">А. Петров</p>
              <p className="sidebar-profile__meta">Заказчик · ООО «Демо Ритейл»</p>
              <a
                className="btn btn-secondary btn-sm sidebar-profile__settings"
                href="profile.html"
                aria-current={page === "profile" ? "page" : undefined}
              >
                Профиль
              </a>
            </div>
            <span className="demo-label">Демо-режим</span>
          </div>
        </aside>
        <div className="sidebar-backdrop" aria-hidden="true" onClick={close} />
        {children}
      </div>
    </MenuContext.Provider>
  );
}

