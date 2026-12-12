import { existsSync } from "node:fs";
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = join(root, ".env");
const examplePath = join(root, ".env.example");

if (!existsSync(envPath) && existsSync(examplePath)) {
  copyFileSync(examplePath, envPath);
  console.warn("\n[setup] Создан .env из .env.example — укажите GIGACHAT_AUTH_KEY\n");
}

if (!existsSync(envPath)) {
  console.warn("[setup] Нет .env — API вернёт 503 до настройки GigaChat\n");
}