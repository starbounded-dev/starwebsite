/**
 * The light on the home page rolls on the ground around a wall of letters.
 * Plain geometry with no renderer, so it can be tested.
 *
 * The letters stand along x, centred on 0, from -half to half. z > 0 is the
 * visitor's side.
 */
export type Point = { x: number; z: number };
export type Ball = Point & { vx: number; vz: number };

export const BALL_RADIUS = 0.3;
/** Half the letters' depth, plus the ball, plus a little air. */
export const WALL = 0.72;
const PACE = 4.5;
const TOP_SPEED = 8.5;
const STEPS_PER_SECOND = 120;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Keeps a target off the letters and inside the scene. */
export function aimAt(point: Point, half: number, front: number): Point {
  const z = clamp(point.z, -5, front);
  return { x: clamp(point.x, -half, half), z: z < 0 ? Math.min(z, -1) : Math.max(z, 1) };
}

function step(ball: Ball, target: Point, half: number, dt: number) {
  const side = ball.z < 0 ? -1 : 1;
  const wanted = target.z < 0 ? -1 : 1;
  let { x: goalX, z: goalZ } = target;
  if (side !== wanted) {
    // Changing side means going around the nearer end of the word.
    const edge = half + 0.5;
    const right = Math.abs(ball.x - edge) + Math.abs(target.x - edge);
    const left = Math.abs(ball.x + edge) + Math.abs(target.x + edge);
    const end = right < left ? 1 : -1;
    if (ball.x * end < half + 0.4) [goalX, goalZ] = [end * (edge + 0.25), side];
    else [goalX, goalZ] = [end * edge, wanted * 1.6];
  }
  let vx = (goalX - ball.x) * PACE;
  let vz = (goalZ - ball.z) * PACE;
  const speed = Math.hypot(vx, vz);
  if (speed > TOP_SPEED) {
    vx *= TOP_SPEED / speed;
    vz *= TOP_SPEED / speed;
  }
  const ease = 1 - Math.exp(-dt * 9);
  ball.vx += (vx - ball.vx) * ease;
  ball.vz += (vz - ball.vz) * ease;
  ball.x += ball.vx * dt;
  ball.z += ball.vz * dt;
  if (Math.abs(ball.x) < half + BALL_RADIUS + 0.06 && Math.abs(ball.z) < WALL) {
    ball.z = side * WALL;
    ball.vz = 0;
  }
}

/** Moves the ball towards `target`. Safe with any `seconds`, including 0 and negative ones. */
export function roll(ball: Ball, target: Point, half: number, seconds: number) {
  // A frame's timestamp can be older than the clock it is compared with.
  const time = clamp(seconds, 0, 0.05);
  const steps = Math.ceil(time * STEPS_PER_SECOND);
  for (let i = 0; i < steps; i++) step(ball, target, half, time / steps);
}
