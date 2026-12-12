import { useEffect, useRef } from "react";

/** Как на trustap.com */
const DOT_RGB = [41, 73, 206];

const RINGS = [
  { rx: 1.1, ry: 0.28, tilt: 0, tiltX: 0.55, speed: 0.22, phase: 0, sa: 0.18, lw: 0.8 },
  { rx: 0.9, ry: 0.32, tilt: 0.95, tiltX: 0.3, speed: -0.18, phase: 1.4, sa: 0.13, lw: 0.6 },
  { rx: 1.3, ry: 0.2, tilt: 0.4, tiltX: 0.7, speed: 0.14, phase: 2.8, sa: 0.09, lw: 0.5 },
  { rx: 0.75, ry: 0.4, tilt: 1.6, tiltX: 0.2, speed: -0.25, phase: 4.1, sa: 0.1, lw: 0.5 },
  { rx: 1.55, ry: 0.15, tilt: 2.2, tiltX: 0.45, speed: 0.1, phase: 5.5, sa: 0.065, lw: 0.4 },
];

const MAGNET_RADIUS = 180;
const ATTRACT_LERP = 0.14;
const RETURN_LERP = 0.08;
const MAX_PULL = 55;
const CURSOR_LERP = 0.12;
/** База trustap.com (rotY = t * 0.25), ускорение всей сцены */
const MOTION_SCALE = 5;
const SPHERE_ROT_SPEED = 0.25 * MOTION_SCALE;
const SPOKE_SPIN = 0.04 * MOTION_SCALE;

function buildParticles() {
  const particles = [];
  for (let phi = 0.18; phi < Math.PI - 0.18; phi += 0.175) {
    const step = 0.175 / (Math.sin(phi) + 0.001);
    for (let theta = 0; theta < Math.PI * 2; theta += step) {
      particles.push({ phi, theta, baseX: 0, baseY: 0, x: 0, y: 0, depth: 0, seeded: false });
    }
  }
  return particles;
}

/**
 * @param {object} props
 * @param {React.RefObject<HTMLCanvasElement>} props.canvasRef
 * @param {React.RefObject<HTMLElement>} [props.rootRef]
 * @param {(layout: { cx: number; cy: number; Rs: number }) => void} [props.onLayout]
 */
export function useImpleoSphereEngine({ canvasRef, rootRef, onLayout }) {
  const onLayoutRef = useRef(onLayout);
  onLayoutRef.current = onLayout;

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef?.current ?? canvas?.parentElement;
    if (!canvas || !root) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const particles = buildParticles();

    let sw = 0;
    let sh = 0;
    let t = 0;
    let raf = 0;
    let running = false;
    let inView = false;
    let tabVisible = !document.hidden;

    let cursorX = -9999;
    let cursorY = -9999;
    let smoothCX = -9999;
    let smoothCY = -9999;
    let cursorOnSphere = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sw = Math.max(1, Math.floor(rect.width));
      sh = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(sw * dpr);
      canvas.height = Math.floor(sh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onLeave = () => {
      cursorOnSphere = false;
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      cursorX = e.clientX - r.left;
      cursorY = e.clientY - r.top;
      cursorOnSphere = true;
    };

    const draw = () => {
      if (!sw || !sh) return;

      ctx.clearRect(0, 0, sw, sh);

      const cx = sw * 0.5;
      const cy = sh * 0.4;
      const baseRs = Math.min(240, Math.min(sw, sh) * 0.36);
      const Rs = baseRs;

      onLayoutRef.current?.({ cx, cy, Rs });

      const rotSpeed = reducedMotion ? 0.25 : SPHERE_ROT_SPEED;
      const rotY = t * rotSpeed;
      const cosRY = Math.cos(rotY);
      const sinRY = Math.sin(rotY);

      const rot3 = (x, y, z) => {
        const xr = x * cosRY + z * sinRY;
        const zr = -x * sinRY + z * cosRY;
        return [xr, y, zr];
      };

      for (let i = 0; i < 36; i += 1) {
        const a = (i / 36) * Math.PI * 2 + t * SPOKE_SPIN;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * Rs * 1.9, cy + Math.sin(a) * Rs * 1.9);
        ctx.strokeStyle = "rgba(41,73,206,.033)";
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      for (let c = 1; c <= 6; c += 1) {
        ctx.beginPath();
        ctx.arc(cx, cy, (c * Rs) / 4, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(41,73,205,.10)";
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      RINGS.forEach((ring) => {
        const pts = [];
        for (let s = 0; s <= 120; s += 1) {
          const a = (s / 120) * Math.PI * 2;
          let x = ring.rx * Math.cos(a) * Rs;
          let y = ring.ry * Math.sin(a) * Rs;
          let z = 0;

          const xt = x * Math.cos(ring.tilt) - y * Math.sin(ring.tilt);
          const yt = x * Math.sin(ring.tilt) + y * Math.cos(ring.tilt);
          x = xt;
          y = yt;

          const yt2 = y * Math.cos(ring.tiltX) - z * Math.sin(ring.tiltX);
          const zt2 = y * Math.sin(ring.tiltX) + z * Math.cos(ring.tiltX);
          y = yt2;
          z = zt2;

          const ra = t * ring.speed * MOTION_SCALE + ring.phase;
          const xr = x * Math.cos(ra) - z * Math.sin(ra);
          const zr = x * Math.sin(ra) + z * Math.cos(ra);
          x = xr;
          z = zr;

          const [rx, ry, rz] = rot3(x, y, z);
          const sc = 1 / (1 + rz / (Rs * 3));
          pts.push([cx + rx * sc, cy + ry * sc, rz]);
        }

        ctx.beginPath();
        pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
        ctx.strokeStyle = `rgba(41,73,206,${ring.sa})`;
        ctx.lineWidth = ring.lw;
        ctx.stroke();

        const di =
          Math.floor(
            (((t * ring.speed * MOTION_SCALE + ring.phase) % (Math.PI * 2)) / (Math.PI * 2)) * pts.length
          ) %
          pts.length;
        if (pts[di]) {
          const [dx, dy, dz] = pts[di];
          const dep = (dz + Rs) / (Rs * 2);
          ctx.beginPath();
          ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(41,73,206,${0.5 * dep + 0.2})`;
          ctx.fill();
        }
      });

      const projected = [];

      particles.forEach((p) => {
        const sinP = Math.sin(p.phi);
        const cosP = Math.cos(p.phi);
        const sinT = Math.sin(p.theta);
        const cosT = Math.cos(p.theta);
        const [x3, y3, z3] = rot3(sinP * cosT, cosP, sinP * sinT);
        const sc = 1 / (1 - z3 * 0.28);
        p.baseX = cx + x3 * Rs * sc;
        p.baseY = cy + y3 * Rs * sc;
        p.depth = (z3 + 1) * 0.5;

        if (!p.seeded) {
          p.x = p.baseX;
          p.y = p.baseY;
          p.seeded = true;
        }

        let nearFactor = 0;

        if (!reducedMotion) {
          const dx = smoothCX - p.baseX;
          const dy = smoothCY - p.baseY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (cursorOnSphere && dist < MAGNET_RADIUS && dist > 0.5) {
            const norm = dist / MAGNET_RADIUS;
            const force = (1 - norm) ** 3;
            const pull = Math.min(dist * 0.85, MAX_PULL) * force;
            const targetX = p.baseX + (dx / dist) * pull;
            const targetY = p.baseY + (dy / dist) * pull;
            nearFactor = force;
            p.x += (targetX - p.x) * ATTRACT_LERP;
            p.y += (targetY - p.y) * ATTRACT_LERP;
          } else {
            p.x += (p.baseX - p.x) * RETURN_LERP;
            p.y += (p.baseY - p.y) * RETURN_LERP;
          }
        } else {
          p.x = p.baseX;
          p.y = p.baseY;
        }

        projected.push({ px: p.x, py: p.y, depth: p.depth, nearFactor });
      });

      projected.sort((a, b) => a.depth - b.depth);

      projected.forEach(({ px, py, depth, nearFactor }) => {
        const alpha = Math.min(1, depth * 0.75 + 0.05 + nearFactor * 0.1);
        const size = depth * 2.2 + 0.3 + nearFactor * 1.2;
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${DOT_RGB[0]},${DOT_RGB[1]},${DOT_RGB[2]},${alpha})`;
        ctx.fill();
      });

      ctx.beginPath();
      ctx.arc(cx, cy, Rs * 0.99, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(41,73,206,.078)";
      ctx.lineWidth = 0.6;
      ctx.stroke();
    };

    const loop = (ts) => {
      t = ts * 0.001;

      if (cursorOnSphere) {
        if (smoothCX === -9999) {
          smoothCX = cursorX;
          smoothCY = cursorY;
        }
        smoothCX += (cursorX - smoothCX) * CURSOR_LERP;
        smoothCY += (cursorY - smoothCY) * CURSOR_LERP;
      }

      draw();
      if (running) {
        raf = requestAnimationFrame(loop);
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const syncMotion = () => {
      if (inView && tabVisible) start();
      else stop();
    };

    const onVisibility = () => {
      tabVisible = !document.hidden;
      syncMotion();
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      syncMotion();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        syncMotion();
      },
      { root: null, threshold: 0.08 }
    );
    io.observe(root);

    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointermove", onMove);
    document.addEventListener("visibilitychange", onVisibility);

    inView = true;
    syncMotion();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [canvasRef, rootRef]);
}