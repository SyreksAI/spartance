import { defineConfig, loadEnv } from "vite";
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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiPort = env.PORT || "8787";
  const nodeApi = `http://127.0.0.1:${apiPort}`;
  const devPort = Number(env.VITE_DEV_PORT) || 5173;
  const fastApi = env.FASTAPI_DEV_URL || "http://127.0.0.1:8001";
  const apiProxy = {
    "/api/diagnose": { target: nodeApi, changeOrigin: true },
    "/api/health": { target: nodeApi, changeOrigin: true },
    "/api": { target: fastApi, changeOrigin: true },
  };

  return {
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
    preview: { proxy: apiProxy },
    server: {
      port: devPort,
      strictPort: true,
      open: "/",
      host: true,
      proxy: apiProxy,
    },
  };
});
