type Point = readonly [x: number, y: number, size: number];
type Figure = { points: readonly Point[]; lines: readonly (readonly [number, number])[] };

/** Every project has a figure: a lantern, a rocket, and the Starbounded mark. */
const figures = {
  lux: {
    points: [[50, 6, 2.6], [78, 32, 2.2], [69, 78, 2.4], [31, 78, 1.9], [22, 32, 2.1], [50, 46, 4.6], [50, 95, 1.6]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 0], [5, 1], [5, 2], [5, 3], [5, 4], [2, 6], [3, 6]],
  },
  launcher: {
    points: [[50, 4, 3.6], [67, 32, 2], [65, 66, 2.4], [85, 92, 2.1], [50, 76, 1.8], [15, 92, 2.4], [35, 66, 1.9], [33, 32, 2.3]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [2, 6]],
  },
  site: {
    points: [[10, 48, 2], [10, 10, 2.8], [50, 10, 2], [90, 52, 2], [90, 90, 2.8], [50, 90, 2], [50, 50, 4.8]],
    lines: [[0, 1], [1, 2], [3, 4], [4, 5]],
  },
} as const satisfies Record<string, Figure>;

export type ProjectKey = keyof typeof figures;

/** Decorative. The project's name is always next to it. */
export function Constellation({ project }: { project: ProjectKey }) {
  const { points, lines }: Figure = figures[project];
  return (
    <svg className="constellation" data-project={project} viewBox="0 0 100 100" aria-hidden="true">
      {lines.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={points[a][0]} y1={points[a][1]} x2={points[b][0]} y2={points[b][1]} pathLength={1} />
      ))}
      {points.map(([x, y, size]) =>
        size > 4 ? (
          <path
            key={`${x}-${y}`}
            d={`M${x} ${y - 11}L${x + 2.6} ${y - 2.6}L${x + 11} ${y}L${x + 2.6} ${y + 2.6}L${x} ${y + 11}L${x - 2.6} ${y + 2.6}L${x - 11} ${y}L${x - 2.6} ${y - 2.6}Z`}
          />
        ) : (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={size} />
        ),
      )}
    </svg>
  );
}
