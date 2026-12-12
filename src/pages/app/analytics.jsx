import { mountPage } from "../mountPage.jsx";
import { WorkspaceLayout, WorkspaceMenuButton } from "./WorkspaceLayout.jsx";

function AnalyticsPage() {
  return (
    <WorkspaceLayout page="analytics">
      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <ol className="breadcrumb">
              <li><a href="overview.html">Кабинет</a></li>
              <li aria-current="page"><h1>KPI и отчёты</h1></li>
            </ol>
          </div>
        </header>
        <main className="app-content">
          <header className="page-heading">
            <div>
              <p>Динамика показателей пилота и прогноз эффекта. <span className="demo-label">Демо</span></p>
            </div>
          </header>
          <div className="kpi-row">
            <div className="kpi-tile"><p className="metric-label">Автоответ без эскалации</p><p className="metric">51%</p></div>
            <div className="kpi-tile"><p className="metric-label">Цель KPI</p><p className="metric">55%</p></div>
            <div className="kpi-tile"><p className="metric-label">Экономия (период)</p><p className="metric">₽ 340k</p></div>
            <div className="kpi-tile"><p className="metric-label">До конца пилота</p><p className="metric">6 дн.</p></div>
          </div>
          <section className="card">
            <div className="card-pad">
              <h2 style={{ fontSize: "var(--text-component)", fontWeight: "600", color: "var(--text)", marginBottom: "var(--space-4)" }}>Динамика KPI (демо)</h2>
              <div className="bar-chart" aria-hidden="true">
                <div className="col"><div className="bar" style={{ height: "40%" }}></div><span className="demo-label">Д1</span></div>
                <div className="col"><div className="bar" style={{ height: "55%" }}></div><span className="demo-label">Д3</span></div>
                <div className="col highlight"><div className="bar" style={{ height: "75%" }}></div><span className="demo-label">Д7</span></div>
                <div className="col"><div className="bar" style={{ height: "68%" }}></div><span className="demo-label">Д8</span></div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </WorkspaceLayout>
  );
}

mountPage(AnalyticsPage);
