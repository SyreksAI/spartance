import { mountPage } from "../mountPage.jsx";
import logo from "../../../assets/impleo-logo.jpg";
import { MarketingHeader } from "./MarketingHeader.jsx";

function ProductPage() {
  return (
    <>
      <MarketingHeader>
      <div className="container">
        <div className="marketing-header-inner">
          <a className="brand" href="index.html"><img className="brand-logo" src={logo} alt="impleo" width="148" height="38" decoding="async" /></a>
          <nav className="marketing-nav">
            <a href="index.html">Главная</a>
            <a href="product.html" aria-current="page">Возможности</a>
            <a href="catalog.html">Каталог решений</a>
            <a href="how-it-works.html">Как работает</a>
            <a href="security.html">Безопасность</a>
          </nav>
          <div className="marketing-actions">
            <a className="btn btn-primary" href="login.html">Войти</a>
          </div>
        </div>
      </div>
    </MarketingHeader>
    <div className="container content-page">
      <h1>Возможности платформы</h1>
      <p>Единый контур внедрения ИИ для заказчика и исполнителя: диагностика процессов, подбор решений, пилот с KPI и контроль бюджета.</p>
      <h2>Для руководителя</h2>
      <p>Оценка потенциала автоматизации, прозрачные этапы, статус эскроу и подтверждение результата до полной оплаты.</p>
      <h2>Для IT-команды и интеграторов</h2>
      <p>Задачи с согласованным scope, репутация на основе завершённых пилотов, управление внедрением в одном интерфейсе.</p>
      <p><a className="btn btn-primary" href="app/overview.html">Открыть демо кабинета</a></p>
    </div>
    </>
  );
}

mountPage(ProductPage);
