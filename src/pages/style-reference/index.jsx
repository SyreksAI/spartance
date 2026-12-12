import { mountPage } from "../mountPage.jsx";

function StyleReferencePage() {
  return (
    <>
      <div className="ds-page">
      <p className="demo-label">Design system reference</p>
      <h1 style={{ fontSize: "var(--text-page)", fontWeight: "600", color: "var(--text)", marginBottom: "8px" }}>Компоненты</h1>
      <p style={{ marginBottom: "32px" }}><a href="../index.html">Продукт</a> · <a href="../app/overview.html">Приложение</a> · <a href="../docs/STYLE-GUIDE.md">STYLE-GUIDE</a></p>

      <section className="ds-block">
        <h2 style={{ fontSize: "var(--text-section)", fontWeight: "600", color: "var(--text)", marginBottom: "16px" }}>Кнопки</h2>
        <div className="ds-row">
          <button type="button" className="btn btn-primary">Primary</button>
          <button type="button" className="btn btn-secondary">Secondary</button>
          <button type="button" className="btn btn-ghost">Ghost</button>
          <button type="button" className="btn btn-primary" disabled>Disabled</button>
        </div>
      </section>

      <section className="ds-block">
        <h2 style={{ fontSize: "var(--text-section)", fontWeight: "600", color: "var(--text)", marginBottom: "16px" }}>Статусы</h2>
        <div className="ds-row">
          <span className="status">Default</span>
          <span className="status status-info">In progress</span>
          <span className="status status-success">KPI met</span>
          <span className="status status-warning">Pending</span>
        </div>
      </section>

      <section className="ds-block">
        <h2 style={{ fontSize: "var(--text-section)", fontWeight: "600", color: "var(--text)", marginBottom: "16px" }}>Metric</h2>
        <p className="metric">₽ 1 200 000</p>
        <p className="metric-label">Прогноз эффекта (демо)</p>
      </section>

      <section className="ds-block card card-pad">
        <h2 style={{ fontSize: "var(--text-section)", fontWeight: "600", color: "var(--text)", marginBottom: "16px" }}>Data table</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Колонка</th><th>Значение</th><th>Статус</th></tr></thead>
            <tbody>
              <tr><td>Пилот</td><td>#P-1042</td><td><span className="status status-info">Active</span></td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
    </>
  );
}

mountPage(StyleReferencePage);
