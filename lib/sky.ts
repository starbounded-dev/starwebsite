import data from "./sky.json";

/**
 * The star chart. Every star is a public commit: its angle is the hour of day
 * in the studio's time zone (midnight at the top, clockwise) and its distance
 * from the centre is the date. scripts/sky.mjs rebuilds the data.
 */
export type Star = {
  index: number;
  day: number;
  minute: number;
  size: number;
  repo: number;
  x: number;
  y: number;
};

export type Box = { x0: number; y0: number; x1: number; y1: number };

/** Same order as the list in scripts/sky.mjs. */
export const skyRepos = [
  { key: "lux", name: "LuxEngine", url: "https://github.com/starbounded-dev/LuxEngine" },
  { key: "launcher", name: "Starbounded Launcher", url: "https://github.com/starbounded-dev/starbounded-launcher" },
  { key: "site", name: "starbounded.com", url: "https://github.com/starbounded-dev/starwebsite" },
] as const;

export const RIM = 1000;
const INNER = 0.1;
const EPOCH = Date.parse(data.epoch);
const lastDay = data.syncedDay;

/** Equal areas for equal time, so a busy month looks busy at any radius. */
export function radiusOf(day: number) {
  const t = Math.min(1, Math.max(0, day / lastDay));
  return RIM * 0.985 * Math.sqrt(INNER ** 2 + (1 - INNER ** 2) * t);
}

export function project(day: number, minute: number) {
  const angle = (minute / 1440) * Math.PI * 2;
  const r = radiusOf(day);
  return {
    x: Math.round(Math.sin(angle) * r),
    y: Math.round(-Math.cos(angle) * r),
  };
}

export const stars: Star[] = (data.stars as number[][]).map(
  ([day, minute, size, repo], index) => ({
    index,
    day,
    minute,
    size,
    repo,
    ...project(day, minute),
  }),
);

export const dayOf = (iso: string) => Math.round((Date.parse(iso) - EPOCH) / 864e5);

export function formatDay(day: number, withYear = true) {
  return new Date(EPOCH + day * 864e5).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}

export function formatMinute(minute: number) {
  const h = Math.floor(minute / 60);
  return `${h % 12 || 12}:${String(minute % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

export const syncedLabel = formatDay(lastDay);

export const inBox = (box: Box) =>
  stars.filter((s) => s.x >= box.x0 && s.x <= box.x1 && s.y >= box.y0 && s.y <= box.y1);

/** One SVG path per star size: zero-length segments drawn with round caps. */
export function starPath(list: readonly Star[], size: number) {
  let d = "";
  for (const s of list) if (s.size === size) d += `M${s.x} ${s.y}h0`;
  return d;
}

/** Joins consecutive stars from the same day, so a day's work is one figure. */
export function dayLines(list: readonly Star[]) {
  let d = "";
  let previous: Star | undefined;
  for (const s of list) {
    if (previous && previous.day === s.day) d += `M${previous.x} ${previous.y}L${s.x} ${s.y}`;
    previous = s;
  }
  return d;
}

/** Keeps a box its own size and inside the chart. */
export function clampBox({ x0, y0, x1, y1 }: Box): Box {
  const w = Math.min(x1 - x0, 2 * RIM);
  const h = Math.min(y1 - y0, 2 * RIM);
  const x = Math.min(RIM - w, Math.max(-RIM, x0));
  const y = Math.min(RIM - h, Math.max(-RIM, y0));
  return { x0: x, y0: y, x1: x + w, y1: y + h };
}

export function describe(list: readonly Star[]) {
  if (list.length === 0) return { count: "No commits", when: "Empty sky. Try closer to midnight.", repos: "" };
  const first = list[0].day;
  const last = list[list.length - 1].day;
  const sameYear = formatDay(first).slice(-4) === formatDay(last).slice(-4);
  const names = skyRepos
    .filter((_, i) => list.some((s) => s.repo === i))
    .map((r) => r.name);
  return {
    count: `${list.length.toLocaleString("en-US")} ${list.length === 1 ? "commit" : "commits"}`,
    when: first === last ? formatDay(first) : `${formatDay(first, !sameYear)} to ${formatDay(last)}`,
    repos: names.join(", ").replace(/, ([^,]*)$/, " and $1"),
  };
}
