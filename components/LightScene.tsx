"use client";

import { useEffect, useRef } from "react";

/**
 * Draws LUXENGINE in 3D over the enclosing NightSky. three.js loads after the
 * page, and the plain heading stays in place if it can't run.
 */
export function LightScene() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current;
    const host = view?.closest<HTMLElement>(".night");
    if (!view || !host) return;
    let live = true;
    let remove: (() => void) | undefined;
    import("@/lib/light-scene")
      .then(({ createLightScene }) => {
        if (!live) return;
        remove = createLightScene(host, view);
        host.dataset.scene = "";
      })
      .catch(() => {
        // No WebGL, or the chunk failed to load: the heading is still there.
      });
    return () => {
      live = false;
      remove?.();
      delete host.dataset.scene;
    };
  }, []);

  return <canvas className="light-scene" ref={canvas} aria-hidden="true" />;
}
