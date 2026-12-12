import { mountPage } from "../mountPage.jsx";
import { WorkspaceLayout, WorkspaceMenuButton, WorkspaceProfileActions } from "./WorkspaceLayout.jsx";

function PilotsPage() {
  return (
    <WorkspaceLayout page="pilots">
      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <ol className="breadcrumb">
              <li><a href="overview.html">Кабинет</a></li>
              <li aria-current="page"><h1>Пилот #P-1042</h1></li>
            </ol>
          </div>
          <div className="header-end">
            <span className="status status-info">Эскроу: ₽ 480 000</span>
            <WorkspaceProfileActions />
          </div>
        </header>
        <main className="app-content">
          <header className="page-heading">
            <div>
              <p>ИИ L1 + RAG · Студия «Север» · <span className="demo-label">демо-проект</span></p>
            </div>
            <button type="button" className="btn btn-secondary">Экспорт отчёта</button>
          </header>
          <div className="kpi-row">
            <div className="kpi-tile"><p className="metric-label">Бюджет</p><p className="metric">₽ 480 000</p></div>
            <div className="kpi-tile"><p className="metric-label">Прогресс</p><p className="metric">57%</p></div>
            <div className="kpi-tile"><p className="metric-label">KPI (цель)</p><p className="metric">≥ 55%</p></div>
            <div className="kpi-tile"><p className="metric-label">Факт (демо)</p><p className="metric">51%</p></div>
          </div>
          <section className="card">
            <div className="card-pad">
              <h2 style={{ fontSize: "var(--text-component)", fontWeight: "600", color: "var(--text)", marginBottom: "var(--space-4)" }}>Этапы и контрольные точки</h2>
              <div className="pilot-timeline">
                <div className="pilot-stage">
                  <span className="status status-success">Завершён</span>
                  <div><strong>Настройка песочницы</strong><br /><span className="text-muted">Ответственный: И. Смирнов</span></div>
                  <span className="text-muted">01–03.12</span>
                </div>
                <div className="pilot-stage">
                  <span className="status status-info">В работе</span>
                  <div><strong>Обучение модели на FAQ</strong><br /><span className="text-muted">Наставник: М. Волков</span></div>
                  <span className="text-muted">04–10.12</span>
                </div>
                <div className="pilot-stage">
                  <span className="status">Ожидает</span>
                  <div><strong>Приёмка KPI заказчиком</strong></div>
                  <span className="text-muted">до 14.12</span>
                </div>
              </div>
            </div>
          </section>
          <section className="card" style={{ marginTop: "var(--space-4)" }}>
            <div className="card-pad">
              <h2 style={{ fontSize: "var(--text-component)", fontWeight: "600", color: "var(--text)", marginBottom: "var(--space-3)" }}>История изменений</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Дата</th><th>Событие</th><th>Автор</th></tr></thead>
                  <tbody>
                    <tr><td>08.12</td><td>Эскроу пополнен</td><td>Система</td></tr>
                    <tr><td>07.12</td><td>KPI уточнён: порог 55%</td><td>А. Петров</td></tr>
                  </tbody>
                </table>
              </div>
              <button type="button" className="btn btn-primary" style={{ marginTop: "var(--space-4)" }}>Подтвердить результат KPI</button>
            </div>
          </section>
        </main>
      </div>
    </WorkspaceLayout>
  );
}

mountPage(PilotsPage);
