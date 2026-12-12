import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const htmlDirs = ["./", "./app/", "./executor/", "./style-reference/"].filter((directory) =>
  existsSync(fileURLToPath(new URL(directory, import.meta.url))),
);

const pages = htmlDirs.flatMap((directory) => {
  const directoryUrl = new URL(directory, import.meta.url);
  return readdirSync(directoryUrl)
    .filter((name) => name.endsWith(".html"))
    .map((name) => fileURLToPath(new URL(name, directoryUrl)));
});

export default defineConfig({
  plugins: [react()],
  root: ".",
  publicDir: "public",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: pages,
    },
  },
  preview: {
    proxy: {
      "/api/diagnose": { target: "http://127.0.0.1:8787", changeOrigin: true },
      "/api/health": { target: "http://127.0.0.1:8787", changeOrigin: true },
      "/api": { target: "http://127.0.0.1:8000", changeOrigin: true },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    open: "/",
    host: true,
    proxy: {
      "/api/diagnose": { target: "http://127.0.0.1:8787", changeOrigin: true },
      "/api/health": { target: "http://127.0.0.1:8787", changeOrigin: true },
      "/api": { target: "http://127.0.0.1:8000", changeOrigin: true },
    },
  },
});