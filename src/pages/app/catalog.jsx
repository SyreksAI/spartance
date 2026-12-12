import { useState } from "react";
import { mountPage } from "../mountPage.jsx";
import { WorkspaceLayout, WorkspaceMenuButton, WorkspaceProfileActions } from "./WorkspaceLayout.jsx";

function CatalogPage() {
  const [view, setView] = useState("table");
  return (
    <WorkspaceLayout page="catalog">
      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <ol className="breadcrumb">
              <li><a href="overview.html">Кабинет</a></li>
              <li aria-current="page"><h1>Каталог решений</h1></li>
            </ol>
          </div>
          <div className="header-end">
            <input className="input search-global" type="search" placeholder="Поиск решений" aria-label="Поиск" />
            <WorkspaceProfileActions />
          </div>
        </header>
        <main className="app-content">
          <header className="page-heading">
            <div>
              <p>Сравнение по срокам, стоимости внедрения и подтверждённым пилотам. <span className="demo-label">Демо</span></p>
            </div>
            <div data-view-toggle="" data-table="#view-table" data-cards="#view-cards">
              <button type="button" className="btn btn-secondary btn-sm" aria-pressed={view === "table"} onClick={() => setView("table")}>Таблица</button>
              <button type="button" className="btn btn-ghost btn-sm" aria-pressed={view === "cards"} onClick={() => setView("cards")}>Компактно</button>
            </div>
          </header>
          <div className="filters-bar">
            <select className="select" aria-label="Отрасль"><option>Все отрасли</option><option>Ритейл</option></select>
            <select className="select" aria-label="Тип"><option>ИИ-ассистенты</option><option>RAG / базы знаний</option></select>
            <select className="select" aria-label="Срок"><option>Срок пилота до 21 дня</option></select>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}><input type="checkbox" defaultChecked /> Только с подтверждёнными пилотами</label>
          </div>
          <div id="view-table" className="table-wrap" hidden={view !== "table"}>
            <table className="data-table">
              <thead>
                <tr>
                  <th><input type="checkbox" aria-label="Выбрать все" /></th>
                  <th>Решение</th>
                  <th>Отрасль</th>
                  <th>Срок внедрения</th>
                  <th>Пилот от</th>
                  <th>Пилоты</th>
                  <th>Соответствие</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><input type="checkbox" /></td>
                  <td><strong>L1 Assistant + RAG</strong><br /><span className="text-muted">Студия «Север»</span></td>
                  <td>Ритейл</td>
                  <td>6–8 нед.</td>
                  <td>₽ 420 000</td>
                  <td>4</td>
                  <td>92%</td>
                  <td><button type="button" className="btn btn-primary btn-sm">Пилот</button></td>
                </tr>
                <tr>
                  <td><input type="checkbox" /></td>
                  <td><strong>Support Copilot Enterprise</strong><br /><span className="text-muted">Интегратор «Линия»</span></td>
                  <td>Ритейл, FMCG</td>
                  <td>8–10 нед.</td>
                  <td>₽ 510 000</td>
                  <td>7</td>
                  <td>88%</td>
                  <td><button type="button" className="btn btn-secondary btn-sm">Сравнить</button></td>
                </tr>
                <tr>
                  <td><input type="checkbox" /></td>
                  <td><strong>RAG Helpdesk Kit</strong><br /><span className="text-muted">Команда + наставник</span></td>
                  <td>E-commerce</td>
                  <td>5–7 нед.</td>
                  <td>₽ 290 000</td>
                  <td>1</td>
                  <td>79%</td>
                  <td><button type="button" className="btn btn-secondary btn-sm">Пилот</button></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div id="view-cards" className="card" hidden={view !== "cards"} style={{ marginTop: "var(--space-4)" }}>
            <div className="card-pad">
              <p className="text-muted">Компактный режим: те же записи в сокращённом виде для мобильных экранов.</p>
            </div>
          </div>
        </main>
      </div>
    </WorkspaceLayout>
  );
}

mountPage(CatalogPage);
