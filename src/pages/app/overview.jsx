import { mountPage } from "../mountPage.jsx";
import { WorkspaceLayout, WorkspaceMenuButton } from "./WorkspaceLayout.jsx";

function OverviewPage() {
  return (
    <WorkspaceLayout page="overview" className="customer-dashboard">

      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <h1>Кабинет заказчика</h1>
          </div>
          <div className="header-end">
            <span className="customer-company">ООО «Демо Ритейл»</span>
            <a className="btn btn-ghost btn-sm" href="settings.html" aria-label="Настройки профиля А. Петрова">А. Петров</a>
          </div>
        </header>

        <main className="app-content">
          <header className="page-heading">
            <div>
              <p>Задачи, пилоты и результаты внедрения ИИ вашей компании. <span className="demo-label">Демо-данные</span></p>
            </div>
            <a className="btn btn-primary" href="diagnost.html">Новая диагностика</a>
          </header>

          <div className="kpi-row">
            <div className="kpi-tile">
              <p className="metric-label">Активные пилоты</p>
              <p className="metric">2</p>
            </div>
            <div className="kpi-tile">
              <p className="metric-label">Бюджет в эскроу</p>
              <p className="metric">₽ 720 000</p>
            </div>
            <div className="kpi-tile">
              <p className="metric-label">KPI на контроле</p>
              <p className="metric">5</p>
            </div>
            <div className="kpi-tile">
              <p className="metric-label">Прогноз эффекта (год)</p>
              <p className="metric">₽ 1,2 млн</p>
            </div>
          </div>

          <div className="customer-sections">
            <section className="card card-pad" aria-labelledby="customer-actions">
              <div className="customer-section-head">
                <h2 id="customer-actions">Требуют вашего внимания</h2>
                <a href="tasks.html">Все задачи</a>
              </div>
              <ul className="customer-actions">
                <li>
                  <div>
                    <h3><a href="diagnost.html">Согласовать техническое задание</a></h3>
                    <p>Диагностика D-2841 · ИИ для поддержки</p>
                  </div>
                  <span className="status status-warning">до 12.12</span>
                </li>
                <li>
                  <div>
                    <h3><a href="pilots.html">Проверить результаты пилота</a></h3>
                    <p>Пилот P-1042 · Приёмка KPI</p>
                  </div>
                  <span className="status">до 14.12</span>
                </li>
                <li>
                  <div>
                    <h3><a href="executors.html">Выбрать исполнителя</a></h3>
                    <p>Список исполнителей для пилота</p>
                  </div>
                  <span className="status">до 15.12</span>
                </li>
              </ul>
            </section>

            <section className="card card-pad stack-4" aria-labelledby="customer-pilot">
              <div className="customer-section-head">
                <h2 id="customer-pilot">Пилот P-1042</h2>
                <span className="status status-info">В работе</span>
              </div>
              <div>
                <h3>ИИ L1 + RAG для поддержки</h3>
                <p>Студия «Север» · день 8 из 14</p>
              </div>
              <div>
                <div className="customer-progress-label"><span>Прогресс</span><strong>57%</strong></div>
                <div className="progress" role="progressbar" aria-label="Прогресс пилота" aria-valuenow="57">
                  <div className="progress-bar" style={{ width: "57%" }}></div>
                </div>
              </div>
              <dl className="customer-pilot-stats">
                <div><dt>В эскроу</dt><dd>₽ 480 000</dd></div>
                <div><dt>Факт / цель KPI</dt><dd>51% / ≥ 55%</dd></div>
              </dl>
              <a className="btn btn-secondary btn-sm" href="pilots.html">Открыть пилот</a>
            </section>
          </div>
        </main>
      </div>
    </WorkspaceLayout>
  );
}

mountPage(OverviewPage);
