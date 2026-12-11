import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import HeroShell from "./components/HeroShell.jsx";

createRoot(document.getElementById("diagnostic-root")).render(
  <StrictMode>
    <HeroShell compact />
  </StrictMode>
);
