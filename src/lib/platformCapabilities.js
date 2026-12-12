/** Возможности «Маршрут ИИ» — узлы орбитальной карты */

import impleoLogo from "../../assets/impleo-logo.jpg";
import { equatorAngleRad, orbitXY } from "./constellationOrbitDecor.js";

export const PLATFORM_HUB = {
  id: "hub",
  x: 50,
  y: 50,
  label: "impleo",
  count: "центр",
  title: "impleo · Маршрут ИИ",
  body: "Единый контур внедрения ИИ для заказчика и исполнителя: от диагностики процесса до пилота с KPI и контролем бюджета.",
  logoSrc: impleoLogo,
};

const CAPABILITY_META = {
  diag: {
    label: "Диагностика",
    count: "AI-сценарий",
    title: "AI-диагностика процессов",
    body: "Структурированный сценарий вместо свободного чата. Бизнес-задача и оценка эффекта до пилота.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=240&h=240&fit=crop",
  },
  kpi: {
    label: "KPI",
    count: "метрики",
    title: "Результат по KPI",
    body: "Согласованные критерии пилота, фиксация эффекта и решение о масштабировании.",
    image: "https://images.unsplash.com/photo-1543286386-713bdd548da4?w=240&h=240&fit=crop",
  },
  tandem: {
    label: "Тандем",
    count: "команда",
    title: "Заказчик и интегратор",
    body: "Согласованный scope, репутация по пилотам и единый контур для IT-команды.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=240&h=240&fit=crop",
  },
  catalog: {
    label: "Каталог",
    count: "подбор",
    title: "Каталог и исполнители",
    body: "Поиск, фильтры и сравнение решений. Компетенции и результаты пилотов, не маркетинг.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=240&h=240&fit=crop",
  },
  pilot: {
    label: "Пилот",
    count: "этапы",
    title: "Управление пилотами",
    body: "Этапы, KPI, бюджет и контрольные точки в одном интерфейсе внедрения.",
    image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=240&h=240&fit=crop",
  },
  escrow: {
    label: "Эскроу",
    count: "бюджет",
    title: "Удержание бюджета",
    body: "Прозрачные этапы, статус эскроу и подтверждение результата до полной оплаты.",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=240&h=240&fit=crop",
  },
};

export const PLATFORM_CAPABILITIES = Object.entries(CAPABILITY_META).map(([id, meta]) => {
  const angleRad = equatorAngleRad(id);
  const angleDeg = (angleRad * 180) / Math.PI;
  const { x, y } = orbitXY(angleDeg);
  return { id, x, y, angleRad, ...meta };
});

const byId = Object.fromEntries(
  [PLATFORM_HUB, ...PLATFORM_CAPABILITIES].map((item) => [item.id, item])
);

export function getPlatformCapability(id) {
  return byId[id] ?? null;
}

export function buildMapNodes(activeIds = [], focusedId = null) {
  const active = new Set(activeIds);
  const hubOn = active.has(PLATFORM_HUB.id) || focusedId === PLATFORM_HUB.id || active.size > 0;

  const hub = {
    ...PLATFORM_HUB,
    on: hubOn,
  };

  const satellites = PLATFORM_CAPABILITIES.map((n) => ({
    ...n,
    angleRad: n.angleRad ?? equatorAngleRad(n.id),
    on: active.has(n.id) || focusedId === n.id,
  }));

  return { hub, satellites };
}