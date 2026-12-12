import { createRoot } from "react-dom/client";

export function mountPage(Page) {
  createRoot(document.getElementById("root")).render(<Page />);
}
