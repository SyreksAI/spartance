import { PublishedSolutions } from "./PublishedSolutions.jsx";
import { mountPage } from "../mountPage.jsx";
import logo from "../../../assets/impleo-logo.jpg";
import { MarketingHeader } from "./MarketingHeader.jsx";

function CatalogPage() {
  return (
    <>
      <MarketingHeader>
      <div className="container">
        <div className="marketing-header-inner">
          <a className="brand" href="index.html"><img className="brand-logo" src={logo} alt="impleo" width="148" height="38" decoding="async" /></a>
          <nav className="marketing-nav"><a href="catalog.html" aria-current="page">Каталог решений</a></nav>
          <a className="btn btn-primary" href="login.html">Войти</a>
        </div>
      </div>
    </MarketingHeader>
    <div className="container content-page">
      <h1>Каталог решений</h1>
      <p>Готовые ИИ-решения с ценой, сроком запуска и заявкой на демонстрацию.</p>
      <PublishedSolutions />
      <p><a href="app/catalog.html">Перейти в каталог приложения (демо)</a></p>
    </div>
    </>
  );
}

mountPage(CatalogPage);
