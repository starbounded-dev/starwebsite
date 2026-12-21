"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { connect, makeSky, type Rect, type Star } from "@/lib/stars";

type Figure = { lines: [number, number][]; born: number };
type Sky = { width: number; height: number; dust: Star[]; bright: Star[]; still: HTMLCanvasElement };

const KEEP = 6;
const TAP = 110;

const toRect = (a: { x: number; y: number }, b: { x: number; y: number }): Rect => ({
  x0: Math.min(a.x, b.x),
  y0: Math.min(a.y, b.y),
  x1: Math.max(a.x, b.x),
  y1: Math.max(a.y, b.y),
});

/**
 * The home page's opening scene. Drag across the sky (or tap it) and the stars
 * inside the bounds join into a constellation, which is the logo's idea of a
 * star held between two corners. Children sit on top of the sky; any element
 * marked data-quiet keeps the stars behind it clear so its text stays readable.
 */
export function NightSky({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawAnother = useRef<() => void>(() => {});
  const wipe = useRef<() => void>(() => {});
  const [message, setMessage] = useState("");
  const [drawn, setDrawn] = useState(0);

  useEffect(() => {
    const host = root.current;
    const view = canvas.current;
    const context = view?.getContext("2d");
    if (!host || !view || !context) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let sky: Sky | null = null;
    let figures: Figure[] = [];
    let start: { x: number; y: number } | null = null;
    let bounds: { rect: Rect; released: number | null } | null = null;
    let colors = { cool: "", warm: "", bound: "", ink: "" };
    let frame = 0;
    let onScreen = true;
    let last = 0;

    const dot = (c: CanvasRenderingContext2D, star: Star, alpha: number) => {
      c.globalAlpha = alpha;
      c.fillStyle = star.warm > 0.8 ? colors.warm : colors.cool;
      c.beginPath();
      c.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      c.fill();
    };

    function build() {
      const { width, height, left, top } = host!.getBoundingClientRect();
      if (!width || !height) return;
      const css = getComputedStyle(host!);
      colors = {
        cool: css.getPropertyValue("--star"),
        warm: css.getPropertyValue("--star-warm"),
        bound: css.getPropertyValue("--bound"),
        ink: css.getPropertyValue("--ink"),
      };
      const quiet = [...host!.querySelectorAll("[data-quiet]")].map((element) => {
        const r = element.getBoundingClientRect();
        return { x0: r.left - left - 10, y0: r.top - top - 8, x1: r.right - left + 10, y1: r.bottom - top + 8 };
      });
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      if (sky && sky.width !== width) figures = [];
      const { dust, bright } = sky && sky.width === width && sky.height === height ? sky : makeSky(width, height, quiet);
      view!.width = Math.round(width * ratio);
      view!.height = Math.round(height * ratio);
      // Dust never changes, so it is painted once and copied each frame.
      const layer = document.createElement("canvas");
      layer.width = view!.width;
      layer.height = view!.height;
      const paint = layer.getContext("2d")!;
      paint.scale(ratio, ratio);
      for (const star of dust) dot(paint, star, star.alpha);
      sky = { width, height, dust, bright, still: layer };
      draw(performance.now());
    }

    function draw(now: number) {
      if (!sky) return;
      const c = context!;
      const ratio = view!.width / sky.width;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      c.clearRect(0, 0, view!.width, view!.height);
      c.drawImage(sky.still, 0, 0);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);

      for (const star of sky.bright) {
        const twinkle = still.matches ? 1 : 0.78 + 0.22 * Math.sin(now / 900 + star.phase * 5);
        dot(c, star, star.alpha * twinkle);
      }

      c.lineCap = "round";
      for (const figure of figures) {
        const progress = still.matches ? 1 : Math.min(1, (now - figure.born) / (180 + figure.lines.length * 70));
        const reach = progress * figure.lines.length;
        c.strokeStyle = colors.bound;
        c.fillStyle = colors.bound;
        c.lineWidth = 1.2;
        figure.lines.forEach(([a, b], index) => {
          const part = Math.min(1, Math.max(0, reach - index));
          if (part === 0) return;
          const from = sky!.bright[a];
          const to = sky!.bright[b];
          c.globalAlpha = 0.6;
          c.beginPath();
          c.moveTo(from.x, from.y);
          c.lineTo(from.x + (to.x - from.x) * part, from.y + (to.y - from.y) * part);
          c.stroke();
          c.globalAlpha = 1;
          for (const star of part === 1 ? [from, to] : [from]) {
            c.beginPath();
            c.arc(star.x, star.y, star.r + 1.2, 0, Math.PI * 2);
            c.fill();
          }
        });
      }

      if (bounds) {
        const fade = bounds.released === null ? 1 : 1 - (now - bounds.released) / 900;
        if (fade <= 0) bounds = null;
        else {
          const { x0, y0, x1, y1 } = bounds.rect;
          const arm = Math.min(26, (x1 - x0) / 2.4, (y1 - y0) / 2.4);
          c.globalAlpha = fade;
          c.strokeStyle = colors.ink;
          c.lineWidth = 4;
          c.lineCap = "butt";
          c.beginPath();
          c.moveTo(x0, y0 + arm);
          c.lineTo(x0, y0);
          c.lineTo(x0 + arm, y0);
          c.moveTo(x1, y1 - arm);
          c.lineTo(x1, y1);
          c.lineTo(x1 - arm, y1);
          c.stroke();
        }
      }
      c.globalAlpha = 1;
    }

    const busy = () => bounds !== null || figures.some((f) => performance.now() - f.born < 1200);
    function loop(now: number) {
      frame = 0;
      // Twinkling is slow, so 30 frames a second is plenty until someone draws.
      if (busy() || now - last > 32) {
        last = now;
        draw(now);
      }
      if (onScreen && (!still.matches || busy())) frame = requestAnimationFrame(loop);
    }
    const wake = () => {
      if (!frame && onScreen) frame = requestAnimationFrame(loop);
    };

    function join(rect: Rect) {
      const lines = connect(sky!.bright, rect);
      const now = performance.now();
      bounds = { rect, released: now };
      if (lines.length === 0) setMessage("Not enough bright stars there. Try a bigger area.");
      else {
        figures = [...figures, { lines, born: now }].slice(-KEEP);
        setDrawn(figures.length);
        setMessage(`${lines.length + 1} stars joined.`);
      }
      wake();
    }

    drawAnother.current = () => {
      if (!sky) return;
      // Look for a patch with enough stars that no figure uses yet.
      const used = new Set(figures.flatMap((f) => f.lines.flat()));
      for (let attempt = 0; attempt < 60; attempt++) {
        const w = Math.min(260, sky.width * 0.6);
        const h = 200;
        const x = Math.random() * (sky.width - w);
        const y = Math.random() * Math.max(1, sky.height - h);
        const rect = { x0: x, y0: y, x1: x + w, y1: y + h };
        const lines = connect(sky.bright, rect);
        if (lines.length >= 4 && (attempt > 40 || !lines.flat().some((i) => used.has(i)))) return join(rect);
      }
    };
    wipe.current = () => {
      figures = [];
      setDrawn(0);
      setMessage("");
      draw(performance.now());
      wake();
    };

    const at = (event: PointerEvent) => {
      const box = host.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const interactive = (event: Event) => (event.target as Element).closest("a, button, [data-quiet]");
    function down(event: PointerEvent) {
      if (event.button !== 0 || interactive(event)) return;
      start = at(event);
    }
    function move(event: PointerEvent) {
      // A moving finger is scrolling the page, so touch only draws by tapping.
      if (!start || event.pointerType === "touch") return;
      const point = at(event);
      if (Math.hypot(point.x - start.x, point.y - start.y) < 8) return;
      bounds = { rect: toRect(start, point), released: null };
      wake();
    }
    function up(event: PointerEvent) {
      if (!start || !sky) return;
      const point = at(event);
      const dragged = Math.hypot(point.x - start.x, point.y - start.y) >= 8;
      const from = start;
      start = null;
      if (dragged && event.pointerType === "touch") return;
      join(dragged ? toRect(from, point) : { x0: point.x - TAP, y0: point.y - TAP, x1: point.x + TAP, y1: point.y + TAP });
    }
    const cancel = () => {
      start = null;
      if (bounds?.released === null) bounds = null;
    };

    const resize = new ResizeObserver(build);
    resize.observe(host);
    const watch = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });
    watch.observe(host);
    const theme = new MutationObserver(build);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    // Web fonts change where the text sits, and so where stars must not be.
    let live = true;
    document.fonts?.ready.then(() => {
      if (!live) return;
      sky = null;
      figures = [];
      build();
    });
    // Stops a drag over the sky from selecting the text it passes.
    const keepSelection = (event: MouseEvent) => {
      if (!interactive(event)) event.preventDefault();
    };
    host.addEventListener("mousedown", keepSelection);
    host.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    build();
    wake();
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      theme.disconnect();
      host.removeEventListener("mousedown", keepSelection);
      host.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, []);

  return (
    <div className="night" ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="night-world" aria-hidden="true" />
      {children}
      <div className="night-play" data-quiet>
        <span>Drag across the sky, or tap it, to join the stars.</span>
        <button type="button" onClick={() => drawAnother.current()}>Draw one for me</button>
        {drawn > 0 ? <button type="button" onClick={() => wipe.current()}>Clear</button> : null}
        <span className="sr-only" role="status">{message}</span>
      </div>
    </div>
  );
}
