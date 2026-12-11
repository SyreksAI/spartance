import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import HeroShell from "./components/HeroShell.jsx";
import PageDotField from "./components/PageDotField.jsx";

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