import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  root: ".",
  publicDir: "public",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: ["index.html", "marketplace.html", "executor/index.html"],
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    open: "/",
    host: true,
  },
});
