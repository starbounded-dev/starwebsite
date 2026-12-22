"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { makeSky, type Star } from "@/lib/stars";

type Sky = { width: number; height: number; dust: Star[]; bright: Star[]; still: HTMLCanvasElement };

/**
 * A quiet, twinkling night sky behind its children. Elements marked data-quiet keep the stars behind them clear, so their
 * text stays readable.
 */
export function NightSky({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = root.current;
    const view = canvas.current;
    const context = view?.getContext("2d");
    if (!host || !view || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let sky: Sky | null = null;
    let colors = { cool: "", warm: "" };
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
      const { width, height, left, top } = view!.getBoundingClientRect();
      if (!width || !height) return;
      const css = getComputedStyle(host!);
      colors = { cool: css.getPropertyValue("--star"), warm: css.getPropertyValue("--star-warm") };
      const quiet = [...host!.querySelectorAll("[data-quiet]")].map((element) => {
        const r = element.getBoundingClientRect();
        return { x0: r.left - left - 10, y0: r.top - top - 8, x1: r.right - left + 10, y1: r.bottom - top + 8 };
      });
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const { dust, bright } = makeSky(width, height, quiet);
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
        const twinkle = reduced.matches ? 1 : 0.72 + 0.28 * Math.sin(now / 900 + star.phase * 5);
        dot(c, star, star.alpha * twinkle);
      }
    }

    function loop(now: number) {
      frame = 0;
      // Twinkling is slow, so 30 frames a second is plenty.
      if (now - last > 32) {
        last = now;
        draw(now);
      }
      wake();
    }
    function wake() {
      if (!frame && onScreen && !reduced.matches) frame = requestAnimationFrame(loop);
    }

    const resize = new ResizeObserver(build);
    resize.observe(view);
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
      if (live) build();
    });
    build();
    wake();
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      theme.disconnect();
    };
  }, []);

  return (
    <div className={cn("night", className)} ref={root}>
      <canvas className="night-stars" ref={canvas} aria-hidden="true" />
      {children}
    </div>
  );
}
