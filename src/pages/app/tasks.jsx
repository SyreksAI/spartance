import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { mountPage } from "../mountPage.jsx";
import { WorkspaceLayout, WorkspaceMenuButton, WorkspaceProfileActions } from "./WorkspaceLayout.jsx";

const tasks = [
  { id: "diagnosis", title: "Согласовать ТЗ по диагностике D-2841", priority: "Высокий", due: "12.12", status: "В работе", tone: "status-warning" },
  { id: "selection", title: "Выбрать исполнителя из shortlist", priority: "Средний", due: "15.12", status: "Ожидает", tone: "" },
];

function TaskActions({ open, onToggle, onClose }) {
  const button = useRef(null);
  const menu = useRef(null);
  const [position, setPosition] = useState(null);

  useLayoutEffect(() => {
    if (!open) return;
    const anchor = button.current.getBoundingClientRect();
    const popup = menu.current.getBoundingClientRect();
    const gap = 8;
    setPosition({
      top: Math.max(gap, anchor.top - popup.height - gap),
      left: Math.max(gap, Math.min(anchor.right - popup.width, window.innerWidth - popup.width - gap)),
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("click", (event) => {
      if (!button.current?.contains(event.target) && !menu.current?.contains(event.target)) onClose();
    }, { signal });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") onClose();
    }, { signal });
    window.addEventListener("scroll", onClose, { signal, passive: true });
    return () => controller.abort();
  }, [open, onClose]);

  return (
    <td className="task-actions">
      <button ref={button} type="button" className="task-menu-toggle" aria-expanded={open}
        aria-label="Действия с задачей" onClick={onToggle}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" />
        </svg>
      </button>
      {open && (
        <div ref={menu} className="task-menu" style={position ?? undefined}>
          <button type="button">Редактировать</button>
          <button type="button" className="task-menu-danger">Удалить</button>
        </div>
      )}
    </td>
  );
}

function TasksPage() {
  const [activeTask, setActiveTask] = useState(null);

  return (
    <WorkspaceLayout page="tasks">
      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <ol className="breadcrumb">
              <li><a href="overview.html">Кабинет</a></li>
              <li aria-current="page"><h1 id="tasks-heading">Мои задачи</h1></li>
            </ol>
          </div>
          <div className="header-end">
            <button type="button" className="btn btn-primary btn-sm task-add-btn">Добавить задачу</button>
            <WorkspaceProfileActions />
          </div>
        </header>
        <main className="app-content">
          <div className="table-wrap" role="region" aria-labelledby="tasks-heading" tabIndex={0}>
            <table className="data-table">
              <thead><tr><th>Задача</th><th>Приоритет</th><th>Срок</th><th>Статус</th><th aria-label="Действия" /></tr></thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td>{task.title}</td><td>{task.priority}</td><td>{task.due}</td>
                    <td><span className={`status ${task.tone}`}>{task.status}</span></td>
                    <TaskActions open={activeTask === task.id}
                      onToggle={() => setActiveTask((current) => current === task.id ? null : task.id)}
                      onClose={() => setActiveTask((current) => current === task.id ? null : current)} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </WorkspaceLayout>
  );
}

mountPage(TasksPage);

