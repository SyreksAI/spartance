import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import PageDotField from "../src/components/PageDotField.jsx";
import "./auth-page.js";

const dotRoot = document.getElementById("page-dot-root");
if (dotRoot) {
  createRoot(dotRoot).render(
    <StrictMode>
      <PageDotField />
    </StrictMode>,
  );
}