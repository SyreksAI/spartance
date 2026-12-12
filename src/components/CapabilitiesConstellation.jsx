import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import ImpleoMark from "./ImpleoMark.jsx";
import { useImpleoSphereEngine } from "./ImpleoSphereCanvas.jsx";
import { buildMapNodes, getPlatformCapability, PLATFORM_HUB } from "../lib/platformCapabilities.js";

const CARD_W = 268;
const CARD_H_EST = 200;
const CARD_PUSH = 72;
const MAP_PAD = 10;

function computeCardPosition(mapWidth, mapHeight, anchorX, anchorY, cx, cy, isHub, Rs) {
  const goRight = anchorX >= cx;
  const halfW = CARD_W / 2;
  const halfH = CARD_H_EST / 2;
  const orbitR = Rs > 0 ? Rs : Math.min(mapWidth, mapHeight) * 0.34;

  let left = goRight ? cx + orbitR + CARD_PUSH + halfW : cx - orbitR - CARD_PUSH - halfW;
  let top = isHub ? cy : anchorY;

  left = Math.min(mapWidth - halfW - MAP_PAD, Math.max(halfW + MAP_PAD, left));
  top = Math.min(mapHeight - halfH - MAP_PAD, Math.max(halfH + MAP_PAD, top));

  return { left, top, side: goRight ? "right" : "left" };
}

function buildCardLinkPath(anchor, cardCenter, side, cardHalfW) {
  const endX = side === "right" ? cardCenter.left - cardHalfW : cardCenter.left + cardHalfW;
  const endY = cardCenter.top;
  if (Math.abs(anchor.y - endY) < 3) {
    return `M ${anchor.x} ${anchor.y} L ${endX} ${endY}`;
  }
  return `M ${anchor.x} ${anchor.y} H ${endX} V ${endY}`;
}

function CapabilityMiniCard({ capabilityId, position, onClose }) {
  const cap = getPlatformCapability(capabilityId);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!capabilityId) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [capabilityId, onClose]);

  useEffect(() => {
    const onPointerDown = (e) => {
      const panel = panelRef.current;
      if (panel?.contains(e.target)) return;
      if (e.target.closest?.(".constellation-map__node")) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [onClose]);

  if (!cap || !position) return null;

  const isHub = capabilityId === PLATFORM_HUB.id;

  return (
    <section
      ref={panelRef}
      className="constellation-mini-card glass-surface"
      role="dialog"
      aria-modal="false"
      aria-labelledby="constellation-mini-card-title"
      tabIndex={-1}
      style={{ left: `${position.left}px`, top: `${position.top}px` }}
    >
      <button type="button" className="constellation-mini-card__close" aria-label="Закрыть" onClick={onClose}>
        ×
      </button>
      <p className="constellation-mini-card__eyebrow">{isHub ? "impleo" : cap.label}</p>
      <h3 id="constellation-mini-card-title">{cap.title}</h3>
      <p className="constellation-mini-card__body">{cap.body}</p>
      <p className="constellation-mini-card__cta">
        <a className="btn btn-primary btn-sm" href="app/overview.html">
          Открыть демо
        </a>
      </p>
    </section>
  );
}

function ConstellationConnectionsMap() {
  const mapRef = useRef(null);
  const canvasRef = useRef(null);
  const hubRef = useRef(null);
  const satRefs = useRef([]);
  const layoutRef = useRef({ cx: 0, cy: 0, Rs: 0 });

  const [focusedId, setFocusedId] = useState(null);
  const [activeIds, setActiveIds] = useState([]);
  const [popoverId, setPopoverId] = useState(null);
  const [cardPos, setCardPos] = useState(null);
  const [linkAnchor, setLinkAnchor] = useState(null);
  const [cardLinkD, setCardLinkD] = useState(null);

  const spokeRefs = useRef([]);
  const { hub, satellites } = useMemo(() => buildMapNodes(activeIds, focusedId), [activeIds, focusedId]);
  const satellitesRef = useRef(satellites);
  const focusedIdRef = useRef(focusedId);

  useEffect(() => {
    focusedIdRef.current = focusedId;
  }, [focusedId]);

  useEffect(() => {
    satellitesRef.current = satellites;
  }, [satellites]);

  const placeNodes = useCallback((layout) => {
    layoutRef.current = layout;
    const hubEl = hubRef.current;
    if (hubEl) {
      hubEl.style.left = `${layout.cx}px`;
      hubEl.style.top = `${layout.cy}px`;
    }

    const hubEdge = layout.Rs * 0.22;
    const focusId = focusedIdRef.current;

    satellitesRef.current.forEach((sat, i) => {
      const el = satRefs.current[i];
      const a = sat.angleRad;
      const sx = layout.cx + Math.cos(a) * layout.Rs;
      const sy = layout.cy + Math.sin(a) * layout.Rs;

      if (el) {
        el.style.left = `${sx}px`;
        el.style.top = `${sy}px`;
        const callout = el.querySelector(".constellation-map__callout");
        if (callout) {
          if (sy < layout.cy) {
            callout.classList.add("constellation-map__callout--below");
          } else {
            callout.classList.remove("constellation-map__callout--below");
          }
        }
      }

      const spoke = spokeRefs.current[i];
      if (spoke) {
        const hx = layout.cx + Math.cos(a) * hubEdge;
        const hy = layout.cy + Math.sin(a) * hubEdge;
        spoke.setAttribute("x1", String(hx));
        spoke.setAttribute("y1", String(hy));
        spoke.setAttribute("x2", String(sx));
        spoke.setAttribute("y2", String(sy));
        const lit = sat.on || sat.id === focusId;
        spoke.classList.toggle("is-on", lit);
        spoke.classList.toggle("is-active", sat.id === focusId);
      }
    });
  }, []);

  useImpleoSphereEngine({ canvasRef, rootRef: mapRef, onLayout: placeNodes });

  const openCapability = useCallback((id, event) => {
    const map = mapRef.current;
    if (!map) return;

    if (popoverId === id) {
      setPopoverId(null);
      setCardPos(null);
      setLinkAnchor(null);
      setCardLinkD(null);
      return;
    }

    const btn = event.currentTarget;
    const mapRect = map.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const anchorX = btnRect.left + btnRect.width / 2 - mapRect.left;
    const anchorY = btnRect.top + btnRect.height / 2 - mapRect.top;
    const { cx, cy, Rs } = layoutRef.current;
    const centerX = cx || mapRect.width / 2;
    const centerY = cy || mapRect.height / 2;

    const pos = computeCardPosition(
      mapRect.width,
      mapRect.height,
      anchorX,
      anchorY,
      centerX,
      centerY,
      id === PLATFORM_HUB.id,
      Rs
    );

    const hubEdge = (Rs || mapRect.width * 0.34) * 0.22;
    const outward = pos.side === "right" ? 1 : -1;
    const linkStart =
      id === PLATFORM_HUB.id
        ? { x: centerX + outward * hubEdge, y: centerY }
        : { x: anchorX, y: anchorY };

    setFocusedId(id);
    setActiveIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setPopoverId(id);
    setCardPos(pos);
    setLinkAnchor(linkStart);
    setCardLinkD(null);
  }, [popoverId]);

  const closeCard = useCallback(() => {
    setPopoverId(null);
    setCardPos(null);
    setLinkAnchor(null);
    setCardLinkD(null);
  }, []);

  useLayoutEffect(() => {
    if (!popoverId || !cardPos || !mapRef.current) return;
    const panel = mapRef.current.querySelector(".constellation-mini-card");
    const mapRect = mapRef.current.getBoundingClientRect();
    if (!panel) return;

    const rect = panel.getBoundingClientRect();
    const halfW = rect.width / 2;
    const halfH = rect.height / 2;
    let { left, top, side } = cardPos;
    left = Math.min(mapRect.width - halfW - MAP_PAD, Math.max(halfW + MAP_PAD, left));
    top = Math.min(mapRect.height - halfH - MAP_PAD, Math.max(halfH + MAP_PAD, top));
    const nextPos = { left, top, side };
    if (left !== cardPos.left || top !== cardPos.top) {
      setCardPos(nextPos);
    }

    if (linkAnchor) {
      setCardLinkD(buildCardLinkPath(linkAnchor, nextPos, side, halfW));
    }
  }, [popoverId, cardPos, linkAnchor]);

  return (
    <div
      ref={mapRef}
      className="constellation-map"
      role="region"
      aria-labelledby="capabilities-heading"
    >

      <canvas ref={canvasRef} className="constellation-map__canvas" aria-hidden="true" />

      <svg className="constellation-map__links" aria-hidden="true">
        {satellites.map((sat, index) => (
          <line
            key={sat.id}
            ref={(el) => {
              spokeRefs.current[index] = el;
            }}
            className="constellation-map__spoke"
          />
        ))}
        {cardLinkD ? <path className="constellation-map__card-link" d={cardLinkD} /> : null}
      </svg>

      <button
        ref={hubRef}
        type="button"
        className={`constellation-map__node constellation-map__node--hub constellation-map__node--placed${
          hub.on ? " is-on" : ""
        }${focusedId === hub.id ? " is-selected" : ""}`}
        title={hub.title}
        aria-label={hub.title}
        aria-expanded={popoverId === hub.id}
        aria-pressed={focusedId === hub.id}
        onClick={(e) => openCapability(hub.id, e)}
      >
        <span className="constellation-map__hub-orb">
          <span className="constellation-map__hub-halo" aria-hidden="true" />
          <span className="constellation-map__hub-core">
            <ImpleoMark className="constellation-map__hub-icon" />
          </span>
        </span>
      </button>

      {satellites.map((n, index) => (
        <button
          key={n.id}
          ref={(el) => {
            satRefs.current[index] = el;
          }}
          type="button"
          className={`constellation-map__node constellation-map__node--placed${n.on ? " is-on" : ""}${
            focusedId === n.id ? " is-selected" : ""
          }`}
          title={n.title}
          aria-expanded={popoverId === n.id}
          aria-pressed={focusedId === n.id}
          onClick={(e) => openCapability(n.id, e)}
        >
          <span className="constellation-map__planet">
            <span className="constellation-map__planet-halo constellation-map__planet-halo--outer" aria-hidden="true" />
            <span className="constellation-map__planet-halo constellation-map__planet-halo--inner" aria-hidden="true" />
            <span className="constellation-map__planet-core" aria-hidden="true" />
          </span>
          <span className="constellation-map__callout">{n.label}</span>
        </button>
      ))}

      {popoverId ? (
        <CapabilityMiniCard capabilityId={popoverId} position={cardPos} onClose={closeCard} />
      ) : null}
    </div>
  );
}

export default function CapabilitiesConstellation() {
  return (
    <div className="capabilities-constellation">
      <header className="capabilities-section__head">
        <h2 id="capabilities-heading" className="capabilities-section__title">
          Возможности платформы
        </h2>
        <p className="capabilities-section__lead">
          Шесть модулей на орбите вокруг impleo. Выберите точку на схеме — откроется карточка с описанием и ссылкой в
          демо.
        </p>
      </header>
      <ConstellationConnectionsMap />
    </div>
  );
}