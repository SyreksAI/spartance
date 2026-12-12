import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const pages = ["./", "./app/", "./executor/", "./style-reference/"].flatMap((directory) => {
  const directoryUrl = new URL(directory, import.meta.url);
  return readdirSync(directoryUrl)
    .filter((name) => name.endsWith(".html"))
    .map((name) => fileURLToPath(new URL(name, directoryUrl)));
});

const proxy = { "/api": "http://127.0.0.1:8000" };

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
  preview: { proxy },
  server: {
    proxy,
    port: 5173,
    strictPort: false,
    open: "/",
    host: true,
  },
});
