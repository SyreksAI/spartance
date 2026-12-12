import { mountPage } from "../mountPage.jsx";
import { WorkspaceLayout, WorkspaceMenuButton } from "./WorkspaceLayout.jsx";

function LearningPage() {
  return (
    <WorkspaceLayout page="learning">
      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <ol className="breadcrumb">
              <li><a href="overview.html">Кабинет</a></li>
              <li aria-current="page"><h1>Обучение</h1></li>
            </ol>
          </div>
        </header>
        <main className="app-content">
          <header className="page-heading">
            <div>
              <p>Микромодули привязаны к этапу внедрения, не отдельный курс. <span className="demo-label">Демо</span></p>
            </div>
          </header>
          <div className="card card-pad">
            <h2 style={{ fontSize: "var(--text-body)", fontWeight: "600", color: "var(--text)" }}>Как согласовать KPI пилота с финансовым директором</h2>
            <p style={{ marginTop: "8px" }}>12 мин · этап «ТЗ и расчёт»</p>
          </div>
        </main>
      </div>
    </WorkspaceLayout>
  );
}

mountPage(LearningPage);
