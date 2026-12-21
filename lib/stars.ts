/** The night sky behind the home page. Pure geometry, so it can be tested. */
export type Star = {
  x: number;
  y: number;
  /** Radius in CSS pixels. */
  r: number;
  alpha: number;
  /** 0 is blue-white, 1 is warm. */
  warm: number;
  /** Twinkle offset. */
  phase: number;
};
export type Rect = { x0: number; y0: number; x1: number; y1: number };

/** Small seeded generator, so the sky is the same on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const inside = (p: { x: number; y: number }, r: Rect) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;

/**
 * Bright stars are spread evenly; dust gathers along a diagonal band, the way
 * the Milky Way does. Nothing is placed inside `quiet`, where text sits.
 */
export function makeSky(width: number, height: number, quiet: readonly Rect[] = []) {
  const random = seeded(7);
  const area = width * height;
  const clear = (p: { x: number; y: number }) => !quiet.some((r) => inside(p, r));
  const bell = () => (random() + random() + random()) / 1.5 - 1;

  const dust: Star[] = [];
  for (let i = 0; i < area / 170; i++) {
    const banded = random() < 0.74;
    const x = random() * width;
    const middle = height * 0.92 - (x / width) * height * 0.86;
    const y = banded ? middle + bell() * height * 0.34 : random() * height;
    const star = { x, y, r: 0.3 + random() ** 3 * 0.6, alpha: 0.12 + random() * 0.45, warm: random(), phase: 0 };
    if (y >= 0 && y <= height && clear(star)) dust.push(star);
  }

  const bright: Star[] = [];
  const gap = 26;
  for (let i = 0; i < area / 3400; i++) {
    const star = {
      x: random() * width,
      y: random() * height,
      r: 0.9 + random() ** 4 * 2.1,
      alpha: 0.65 + random() * 0.35,
      warm: random(),
      phase: random() * Math.PI * 2,
    };
    if (clear(star) && !bright.some((b) => Math.hypot(b.x - star.x, b.y - star.y) < gap)) bright.push(star);
  }
  return { dust, bright };
}
