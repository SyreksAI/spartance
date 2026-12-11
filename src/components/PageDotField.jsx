import { useEffect, useRef } from "react";

const GRID_STEP = 14;
const BASE_RADIUS = 1;
const INFLUENCE = 184;
const REPEL_FORCE = 3.45;
const SPRING = 0.038;
const FRICTION = 0.82;
const CURSOR_LERP = 0.22;

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function PageDotField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const staticMode = reducedMotion();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots = [];
    let rafId = 0;
    let alive = true;

    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    function buildGrid() {
      dots = [];
      const cols = Math.ceil(width / GRID_STEP) + 1;
      const rows = Math.ceil(height / GRID_STEP) + 1;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const jitter = (row * 7 + col * 13) % 5;
          const baseX = col * GRID_STEP + (row % 2 === 0 ? 0 : GRID_STEP * 0.5) + jitter * 0.2;
          const baseY = row * GRID_STEP + jitter * 0.15;
          if (baseX > width + GRID_STEP || baseY > height + GRID_STEP) continue;
          dots.push({ baseX, baseY, x: baseX, y: baseY, vx: 0, vy: 0 });
        }
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGrid();
    }

    function onPointerMove(e) {
      if (staticMode) return;
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
    }

    function onPointerLeave() {
      pointer.tx = -9999;
      pointer.ty = -9999;
    }

    function frame() {
      if (!alive) return;

      pointer.x += (pointer.tx - pointer.x) * CURSOR_LERP;
      pointer.y += (pointer.ty - pointer.y) * CURSOR_LERP;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < dots.length; i += 1) {
        const dot = dots[i];
        if (!staticMode) {
          const dx = dot.x - pointer.x;
          const dy = dot.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < INFLUENCE) {
            const t = 1 - dist / INFLUENCE;
            const push = t * t * t * REPEL_FORCE;
            dot.vx += (dx / dist) * push;
            dot.vy += (dy / dist) * push;
          }

          dot.vx += (dot.baseX - dot.x) * SPRING;
          dot.vy += (dot.baseY - dot.y) * SPRING;
          dot.vx *= FRICTION;
          dot.vy *= FRICTION;
          dot.x += dot.vx;
          dot.y += dot.vy;
        } else {
          dot.x = dot.baseX;
          dot.y = dot.baseY;
          dot.vx = 0;
          dot.vy = 0;
        }
      }

      for (let i = 0; i < dots.length; i += 1) {
        const dot = dots[i];
        const disp = Math.hypot(dot.x - dot.baseX, dot.y - dot.baseY);
        const alpha = 0.1 + Math.min(disp / 12, 0.42);
        const radius = BASE_RADIUS + Math.min(disp / 8.5, 1.55);
        ctx.beginPath();
        ctx.fillStyle = `rgba(37, 99, 235, ${alpha})`;
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    rafId = window.requestAnimationFrame(frame);

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div className="page-dot-field" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}