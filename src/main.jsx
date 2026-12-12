import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import HeroShell from "./components/HeroShell.jsx";
import PageDotField from "./components/PageDotField.jsx";
import MarketplaceApp from "./components/MarketplaceApp.jsx";

const dotRoot = document.getElementById("page-dot-root");
if (dotRoot) {
  createRoot(dotRoot).render(
    <StrictMode>
      <PageDotField />
    </StrictMode>
  );
}

const rootEl = document.getElementById("hero-shell-root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <HeroShell />
    </StrictMode>
  );
}

const marketplaceRoot = document.getElementById("marketplace-root");
if (marketplaceRoot) {
  createRoot(marketplaceRoot).render(
    <StrictMode>
      <MarketplaceApp />
    </StrictMode>
  );
}
