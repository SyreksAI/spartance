import { mountPage } from "../mountPage.jsx";
import { WorkspaceLayout, WorkspaceMenuButton } from "./WorkspaceLayout.jsx";

function ExecutorsPage() {
  return (
    <WorkspaceLayout page="executors">
      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <ol className="breadcrumb">
              <li><a href="overview.html">Кабинет</a></li>
              <li aria-current="page"><h1 id="executors-heading">Исполнители</h1></li>
            </ol>
          </div>
        </header>
        <main className="app-content">
          <header className="page-heading">
            <div>
              <p>Профили с подтверждёнными пилотами и отраслевой специализацией. <span className="demo-label">Демо</span></p>
            </div>
          </header>
          <div className="table-wrap" role="region" aria-labelledby="executors-heading" tabIndex="0">
            <table className="data-table">
              <thead><tr><th>Команда</th><th>Отрасли</th><th>Пилоты</th><th>Средний срок</th><th></th></tr></thead>
              <tbody>
                <tr><td>Студия «Север»</td><td>Ритейл</td><td>4</td><td>7 нед.</td><td><a href="catalog.html">Решения</a></td></tr>
                <tr><td>М. Волков + А. Козлов</td><td>E-commerce</td><td>1</td><td>5 нед.</td><td><a href="pilots.html">Пилот</a></td></tr>
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </WorkspaceLayout>
  );
}

mountPage(ExecutorsPage);
