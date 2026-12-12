import { mountPage } from "../mountPage.jsx";
import logo from "../../../assets/impleo-logo.jpg";
import { LandingNavigation, MarketingHeader } from "./MarketingHeader.jsx";
import HeroShell from "../../components/HeroShell.jsx";
import PageDotField from "../../components/PageDotField.jsx";
import "../landing.css";

function IndexPage() {
  return (
    <>
      <div id="page-dot-root"><PageDotField /></div>
    <MarketingHeader>
      <div className="container">
        <div className="marketing-header-inner">
        <a className="brand" href="#glavnaya">
          <img className="brand-logo" src={logo} alt="impleo" width="148" height="38" decoding="async" />
        </a>
        <LandingNavigation />
        <div className="marketing-actions">
          <a className="btn btn-primary" href="login.html">Войти</a>
        </div>
        </div>
      </div>
    </MarketingHeader>

    <section className="hero hero--fullscreen page-anchor" id="glavnaya">
      <div className="container hero-shell" id="hero-shell-root"><HeroShell /></div>
      <noscript>
        <div className="container" style={{ padding: "24px" }}>Включите JavaScript или выполните npm run dev</div>
      </noscript>
    </section>

    <section className="page-section page-anchor" id="vozmozhnosti">
      <div className="container content-page">
        <h2>Возможности платформы</h2>
        <p className="section-lead">
          Единый контур внедрения ИИ для заказчика и исполнителя: диагностика процессов, подбор решений, пилот с KPI и
          контроль бюджета.
        </p>
        <div className="feature-grid">
          <article className="feature-item">
            <h3>AI-диагностика процессов</h3>
            <p>Структурированный сценарий вместо свободного чата. Формирование бизнес-задачи и оценки эффекта.</p>
          </article>
          <article className="feature-item">
            <h3>Каталог и исполнители</h3>
            <p>Поиск, фильтры, сравнение решений. Компетенции и результаты пилотов, а не маркетинговые описания.</p>
          </article>
          <article className="feature-item">
            <h3>Управление пилотами</h3>
            <p>Этапы, KPI, бюджет, эскроу и контрольные точки в одном интерфейсе внедрения.</p>
          </article>
        </div>
        <h3 className="section-subtitle">Для руководителя</h3>
        <p>Оценка потенциала автоматизации, прозрачные этапы, статус эскроу и подтверждение результата до полной оплаты.</p>
        <h3 className="section-subtitle">Для IT-команды и интеграторов</h3>
        <p>Задачи с согласованным scope, репутация на основе завершённых пилотов, управление внедрением в одном интерфейсе.</p>
        <p style={{ marginTop: "var(--space-5)" }}>
          <a className="btn btn-primary" href="app/overview.html">Открыть демо кабинета</a>
        </p>
      </div>
    </section>

    <section className="page-section page-anchor" id="katalog">
      <div className="container content-page">
        <h2>Каталог решений</h2>
        <p className="section-lead">
          Публичный обзор направлений внедрения. Полный поиск, фильтры и запуск пилота доступны после авторизации.
        </p>
        <ul className="catalog-preview-list">
          <li><strong>Поддержка и L1</strong> — ассистенты, RAG, маршрутизация обращений</li>
          <li><strong>Продажи и лиды</strong> — квалификация, ответы в мессенджерах, CRM</li>
          <li><strong>Операции и склад</strong> — прогноз спроса, пополнение, логистика</li>
          <li><strong>Документы и compliance</strong> — IDP, согласование договоров, контроль полей</li>
        </ul>
        <p><a className="btn btn-secondary" href="app/catalog.html">Перейти в каталог приложения (демо)</a></p>
      </div>
    </section>

    <section className="page-section page-anchor" id="kak-rabotaet">
      <div className="container content-page">
        <h2>Как работает внедрение</h2>
        <ol className="steps-list">
          <li><strong>Диагностика</strong> — структурированный анализ процесса и формирование бизнес-задачи.</li>
          <li><strong>ТЗ и расчёт</strong> — оценка эффекта, бюджет и критерии пилота.</li>
          <li><strong>Тандем и песочница</strong> — подбор исполнителя, изолированная среда, эскроу.</li>
          <li><strong>Результат по KPI</strong> — подтверждение метрик и решение о масштабировании.</li>
        </ol>
      </div>
    </section>

    <section className="page-section page-anchor" id="bezopasnost">
      <div className="container content-page">
        <h2>Безопасность и гарантии</h2>
        <p className="section-lead">
          Удержание бюджета до подтверждения KPI, аудит этапов пилота, разграничение доступа по ролям в рабочем
          пространстве.
        </p>
        <p className="demo-label">Раздел демонстрирует структуру коммерческого продукта; юридические тексты подлежат отдельной проработке.</p>
      </div>
    </section>

    <footer className="footer">
      <div className="container">
        <p>Маршрут ИИ · демонстрационный прототип · данные помечены как демо</p>
      </div>
    </footer>
    </>
  );
}

mountPage(IndexPage);
