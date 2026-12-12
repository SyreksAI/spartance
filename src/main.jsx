import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import HeroShell from "./components/HeroShell.jsx";
import PageDotField from "./components/PageDotField.jsx";
import CapabilitiesConstellation from "./components/CapabilitiesConstellation.jsx";
import CatalogDirections from "./components/CatalogDirections.jsx";
import ImplementationJourney from "./components/ImplementationJourney.jsx";
import MarketplaceApp from "./components/MarketplaceApp.jsx";

const dotRoot = document.getElementById("page-dot-root");
if (dotRoot) {
  createRoot(dotRoot).render(
    <StrictMode>
      <PageDotField />
    </StrictMode>
  );
}

const capRoot = document.getElementById("capabilities-section-root");
if (capRoot) {
  createRoot(capRoot).render(
    <StrictMode>
      <CapabilitiesConstellation />
    </StrictMode>
  );
}

const catalogRoot = document.getElementById("catalog-section-root");
if (catalogRoot) {
  createRoot(catalogRoot).render(
    <StrictMode>
      <CatalogDirections />
    </StrictMode>
  );
}

const journeyRoot = document.getElementById("journey-section-root");
if (journeyRoot) {
  createRoot(journeyRoot).render(
    <StrictMode>
      <ImplementationJourney />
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