import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import HeroShell from "./components/HeroShell.jsx";

const rootEl = document.getElementById("hero-shell-root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <HeroShell />
    </StrictMode>
  );
}