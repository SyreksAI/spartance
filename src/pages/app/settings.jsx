import { mountPage } from "../mountPage.jsx";
import { WorkspaceLayout, WorkspaceMenuButton } from "./WorkspaceLayout.jsx";

function SettingsPage() {
  return (
    <WorkspaceLayout page="settings">
      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <ol className="breadcrumb">
              <li><a href="overview.html">Кабинет</a></li>
              <li aria-current="page"><h1>Настройки</h1></li>
            </ol>
          </div>
        </header>
        <main className="app-content">
          <div className="card card-pad" style={{ maxWidth: "480px" }}>
            <div className="field">
              <label>Рабочее пространство</label>
              <input className="input" type="text" defaultValue="ООО «Демо Ритейл»" />
            </div>
            <div className="field">
              <label>Уведомления о KPI</label>
              <select className="select"><option>Email + в приложении</option></select>
            </div>
            <button type="button" className="btn btn-primary">Сохранить</button>
          </div>
        </main>
      </div>
    </WorkspaceLayout>
  );
}

mountPage(SettingsPage);
