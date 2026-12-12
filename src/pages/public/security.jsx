import { mountPage } from "../mountPage.jsx";
import logo from "../../../assets/impleo-logo.jpg";
import { MarketingHeader } from "./MarketingHeader.jsx";

function SecurityPage() {
  return (
    <>
      <MarketingHeader>
      <div className="container">
        <div className="marketing-header-inner">
          <a className="brand" href="index.html"><img className="brand-logo" src={logo} alt="impleo" width="148" height="38" decoding="async" /></a>
          <nav className="marketing-nav"><a href="security.html" aria-current="page">Безопасность</a></nav>
          <a className="btn btn-primary" href="login.html">Войти</a>
        </div>
      </div>
    </MarketingHeader>
    <div className="container content-page">
      <h1>Безопасность и гарантии</h1>
      <p>Удержание бюджета до подтверждения KPI, аудит этапов пилота, разграничение доступа по ролям в рабочем пространстве.</p>
      <p className="demo-label">Раздел демонстрирует структуру коммерческого продукта; юридические тексты подлежат отдельной проработке.</p>
    </div>
    </>
  );
}

mountPage(SecurityPage);
