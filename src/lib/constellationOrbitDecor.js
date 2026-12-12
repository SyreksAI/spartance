/** Углы узлов на экваторе сферы (как на trustap.com) */

const TAG_COUNT = 6;
const TAG_START = -Math.PI / 2;

/** Порядок модулей по кругу, начиная сверху по часовой */
export const EQUATOR_NODE_ORDER = ["diag", "tandem", "catalog", "pilot", "escrow", "kpi"];

export function equatorAngleRad(id) {
  const index = EQUATOR_NODE_ORDER.indexOf(id);
  const i = index >= 0 ? index : 0;
  return TAG_START + i * ((Math.PI * 2) / TAG_COUNT);
}

/** Fallback % для SSR / до отрисовки canvas */
export function orbitXY(angleDeg, rx = 40, ry = 35, cx = 50, cy = 50) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Math.round((cx + rx * Math.cos(rad)) * 10) / 10,
    y: Math.round((cy + ry * Math.sin(rad)) * 10) / 10,
  };
}