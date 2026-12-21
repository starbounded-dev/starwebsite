"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  clampBox,
  dayLines,
  dayOf,
  describe,
  formatDay,
  formatMinute,
  inBox,
  radiusOf,
  RIM,
  skyRepos,
  stars,
  type Box,
} from "@/lib/sky";
import { Stars } from "./StarDisc";

const views: { label: string; box: Box }[] = [
  { label: "Around midnight", box: { x0: -330, y0: -960, x1: 330, y1: -500 } },
  { label: "Over lunch", box: { x0: -260, y0: 520, x1: 260, y1: 960 } },
  { label: "The first months", box: { x0: -520, y0: -520, x1: 520, y1: 520 } },
  { label: "Everything", box: { x0: -RIM, y0: -RIM, x1: RIM, y1: RIM } },
];

const hours = Array.from({ length: 24 }, (_, h) => h);
const hourNames: Record<number, string> = { 0: "Midnight", 6: "6 am", 12: "Noon", 18: "6 pm" };
const rings = ["2025", "2026"].map((year) => ({ year, r: radiusOf(dayOf(`${year}-01-01`)) }));
const MIN = 60;
const LISTED = 4;

type Drag = { mode: "draw" | "move"; x: number; y: number; box: Box; moved: boolean };

export function SkyChart() {
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  const [box, setBox] = useState<Box>(views[0].box);
  const [subjects, setSubjects] = useState<[string, string][] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/sky.json", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then(setSubjects)
      // Without subjects the list falls back to dates and times.
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const framed = useMemo(() => inBox(box), [box]);
  const summary = describe(framed);
  const everyStar = useMemo(() => <Stars list={stars} className="stars-all" />, []);
  const listed = framed.slice(-LISTED).reverse();

  function locate(event: PointerEvent) {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return null;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x: Math.round(p.x), y: Math.round(p.y) };
  }

  const centredAt = (p: { x: number; y: number }, from: Box) => {
    // A box that covers the whole chart has nowhere to go, so start smaller.
    const w = Math.min(from.x1 - from.x0, RIM) / 2;
    const h = Math.min(from.y1 - from.y0, RIM) / 2;
    return clampBox({ x0: p.x - w, y0: p.y - h, x1: p.x + w, y1: p.y + h });
  };

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return;
    const p = locate(event);
    if (!p) return;
    const inside = p.x > box.x0 && p.x < box.x1 && p.y > box.y0 && p.y < box.y1;
    const full = box.x1 - box.x0 >= 2 * RIM;
    // A finger on open sky scrolls the page; a tap there moves the bounds.
    if (event.pointerType === "touch" && (!inside || full)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { mode: inside && !full ? "move" : "draw", ...p, box, moved: false };
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const d = drag.current;
    const p = d && locate(event);
    if (!d || !p || event.buttons === 0) return;
    if (!d.moved && Math.hypot(p.x - d.x, p.y - d.y) < 14) return;
    d.moved = true;
    if (d.mode === "move") {
      const dx = p.x - d.x;
      const dy = p.y - d.y;
      setBox(clampBox({ x0: d.box.x0 + dx, y0: d.box.y0 + dy, x1: d.box.x1 + dx, y1: d.box.y1 + dy }));
      return;
    }
    const cap = (n: number) => Math.min(RIM, Math.max(-RIM, n));
    const [ax, ay, bx, by] = [cap(d.x), cap(d.y), cap(p.x), cap(p.y)];
    setBox(
      clampBox({
        x0: Math.min(ax, bx),
        y0: Math.min(ay, by),
        x1: Math.max(ax, bx, Math.min(ax, bx) + MIN),
        y1: Math.max(ay, by, Math.min(ay, by) + MIN),
      }),
    );
  }

  function onClick(event: PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) {
    const moved = drag.current?.moved;
    drag.current = null;
    if (moved) return;
    const p = locate(event as PointerEvent);
    if (p) setBox((current) => centredAt(p, current));
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = 50;
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (!move) return;
    event.preventDefault();
    const [dx, dy] = move;
    setBox((b) =>
      event.shiftKey
        ? clampBox({ ...b, x1: Math.max(b.x0 + MIN, b.x1 + dx), y1: Math.max(b.y0 + MIN, b.y1 + dy) })
        : clampBox({ x0: b.x0 + dx, y0: b.y0 + dy, x1: b.x1 + dx, y1: b.y1 + dy }),
    );
  }

  const arm = Math.min(90, (box.x1 - box.x0) / 2.4, (box.y1 - box.y0) / 2.4);

  return (
    <div className="sky">
      <svg
        ref={svg}
        className="sky-chart"
        viewBox="-1130 -1130 2260 2260"
        role="group"
        aria-label={`Star chart of ${stars.length.toLocaleString("en-US")} public commits, by hour of day and date`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerCancel={() => (drag.current = null)}
        onClick={onClick}
      >
        <defs>
          <linearGradient id="sky-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="sky-night" />
            <stop offset="0.55" className="sky-dusk" />
            <stop offset="1" className="sky-noon" />
          </linearGradient>
          <clipPath id="sky-reveal">
            <circle className="sky-reveal" r={RIM + 40} />
          </clipPath>
        </defs>
        <circle className="sky-face" r={RIM} fill="url(#sky-face)" />
        <g className="sky-grid" aria-hidden="true">
          {hours.map((h) => (
            <line key={h} x1="0" x2="0" y1={h % 6 ? -RIM : -radiusOf(0)} y2={h % 6 ? -RIM + 24 : -RIM} transform={`rotate(${h * 15})`} />
          ))}
          {rings.map(({ year, r }) => (
            <g key={year}>
              <circle r={r} />
              <text x={Math.round(Math.sin(1.31) * r)} y={Math.round(-Math.cos(1.31) * r)} dy="12">{year}</text>
            </g>
          ))}
        </g>
        <g className="sky-hours" aria-hidden="true">
          {Object.entries(hourNames).map(([h, name]) => (
            <text key={h} transform={{ 0: "translate(0 -1040)", 6: "translate(1040 0) rotate(90)", 12: "translate(0 1078)", 18: "translate(-1040 0) rotate(-90)" }[h]}>
              {name}
            </text>
          ))}
        </g>
        <g clipPath="url(#sky-reveal)">
          {everyStar}
          <path className="sky-lines" d={dayLines(framed)} />
          <Stars list={framed} className="stars-framed" />
        </g>
        <g
          className="sky-bounds"
          tabIndex={0}
          role="group"
          aria-label="Bounds. Arrow keys move them, Shift and arrow keys resize them."
          onKeyDown={onKeyDown}
        >
          <rect x={box.x0} y={box.y0} width={box.x1 - box.x0} height={box.y1 - box.y0} />
          <path d={`M${box.x0} ${box.y0 + arm}V${box.y0}h${arm}M${box.x1} ${box.y1 - arm}V${box.y1}h${-arm}`} />
        </g>
      </svg>

      <div className="sky-readout">
        <div className="sky-views" role="group" aria-label="Places to look">
          {views.map((view) => (
            <button key={view.label} type="button" aria-pressed={view.box === box} onClick={() => setBox(view.box)}>
              {view.label}
            </button>
          ))}
        </div>
        <p className="sky-summary" aria-live="polite" aria-atomic="true">
          <strong>{summary.count}</strong>
          <span>{summary.when}</span>
        </p>
        <ol className="sky-log">
          {listed.map((star) => {
            const [hash, subject] = subjects?.[star.index] ?? [];
            return (
              <li key={star.index}>
                <a href={hash ? `${skyRepos[star.repo].url}/commit/${hash}` : skyRepos[star.repo].url}>
                  {subject ?? skyRepos[star.repo].name}
                </a>
                <span>
                  {formatDay(star.day)}, {formatMinute(star.minute)}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
