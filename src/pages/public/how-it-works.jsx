import { mountPage } from "../mountPage.jsx";
import logo from "../../../assets/impleo-logo.jpg";
import { MarketingHeader } from "./MarketingHeader.jsx";

function HowItWorksPage() {
  return (
    <>
      <MarketingHeader>
      <div className="container">
        <div className="marketing-header-inner">
          <a className="brand" href="index.html"><img className="brand-logo" src={logo} alt="impleo" width="148" height="38" decoding="async" /></a>
          <nav className="marketing-nav">
            <a href="how-it-works.html" aria-current="page">Как работает</a>
          </nav>
          <a className="btn btn-primary" href="login.html">Войти</a>
        </div>
      </div>
    </MarketingHeader>
    <div className="container content-page">
      <h1>Как работает внедрение</h1>
      <ol>
        <li><strong>Диагностика</strong> — структурированный анализ процесса и формирование бизнес-задачи.</li>
        <li><strong>ТЗ и расчёт</strong> — оценка эффекта, бюджет и критерии пилота.</li>
        <li><strong>Тандем и песочница</strong> — подбор исполнителя, изолированная среда, эскроу.</li>
        <li><strong>Результат по KPI</strong> — подтверждение метрик и решение о масштабировании.</li>
      </ol>
    </div>
    </>
  );
}

mountPage(HowItWorksPage);
