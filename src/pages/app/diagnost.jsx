import { mountPage } from "../mountPage.jsx";
import { WorkspaceLayout, WorkspaceMenuButton } from "./WorkspaceLayout.jsx";
import HeroShell from "../../components/HeroShell.jsx";

function DiagnostPage() {
  return (
    <WorkspaceLayout page="diagnost">

      <div className="app-main">
        <header className="app-header">
          <div className="header-start">
            <WorkspaceMenuButton />
            <ol className="breadcrumb">
              <li><a href="overview.html">Кабинет</a></li>
              <li aria-current="page"><h1>AI-диагностика</h1></li>
            </ol>
          </div>
        </header>

        <main className="app-content">
          <div id="diagnostic-root"><HeroShell compact /></div>
        </main>
      </div>
    </WorkspaceLayout>
  );
}

mountPage(DiagnostPage);
