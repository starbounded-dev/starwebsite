import assert from "node:assert/strict";
import { test } from "node:test";
import { aimAt, BALL_RADIUS, roll, type Ball } from "../lib/ball";
import { seeded } from "../lib/stars";

const HALF = 6;
const LETTERS = 0.21;

test("the ball goes around the word and never through it", () => {
  const random = seeded(3);
  const ball: Ball = { x: -3, z: 2, vx: 0, vz: 0 };
  let crossings = 0;
  for (let i = 0; i < 300; i++) {
    const target = aimAt({ x: (random() - 0.5) * 16, z: (random() - 0.5) * 10 }, HALF, 4.2);
    for (let f = 0; f < 60; f++) {
      const side = Math.sign(ball.z);
      roll(ball, target, HALF, 1 / 60);
      if (Math.sign(ball.z) !== side) crossings++;
      const touching = Math.abs(ball.x) < HALF + BALL_RADIUS && Math.abs(ball.z) < LETTERS + BALL_RADIUS;
      assert.ok(!touching, `inside the letters at ${ball.x}, ${ball.z}`);
    }
  }
  assert.ok(crossings > 40);
});

test("the ball reaches a target on the other side", () => {
  const ball: Ball = { x: 0, z: 2, vx: 0, vz: 0 };
  const target = aimAt({ x: 1, z: -2 }, HALF, 4.2);
  for (let f = 0; f < 400; f++) roll(ball, target, HALF, 1 / 60);
  assert.ok(Math.hypot(ball.x - target.x, ball.z - target.z) < 0.05);
});

test("empty, backwards and very long frames are safe", () => {
  // A negative first frame once looped forever and froze the page.
  for (const seconds of [0, -1, -0.004, 30]) {
    const ball: Ball = { x: -3, z: 2, vx: 0, vz: 0 };
    roll(ball, { x: 3, z: 2 }, HALF, seconds);
    assert.ok(Number.isFinite(ball.x) && ball.x >= -3 && ball.x < 0);
  }
});
