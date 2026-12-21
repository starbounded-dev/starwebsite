import { dayOf, radiusOf, RIM, starPath, stars, type Star } from "@/lib/sky";

const sizes = [0, 1, 2, 3];

/** The stars themselves. Shared by the big chart and the small project discs. */
export function Stars({ list, className }: { list: readonly Star[]; className?: string }) {
  return (
    <g className={className}>
      {sizes.map((size) => (
        <path key={size} className="star" data-size={size} d={starPath(list, size)} />
      ))}
    </g>
  );
}

/** A small chart with one project's commits on it. Decorative. */
export function StarDisc({ repo }: { repo: number }) {
  return (
    <svg className="disc-small" viewBox="-1020 -1020 2040 2040" aria-hidden="true">
      <circle className="disc-face" r={RIM} />
      <circle className="disc-ring" r={radiusOf(dayOf("2025-01-01"))} />
      <circle className="disc-ring" r={radiusOf(dayOf("2026-01-01"))} />
      <Stars list={stars.filter((s) => s.repo === repo)} />
    </svg>
  );
}
