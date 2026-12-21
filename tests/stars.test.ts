import assert from "node:assert/strict";
import { test } from "node:test";
import { connect, makeSky, type Star } from "../lib/stars";

const quiet = { x0: 40, y0: 100, x1: 640, y1: 420 };

test("the sky is the same on every visit and leaves room for text", () => {
  const sky = makeSky(1440, 820, [quiet]);
  assert.deepEqual(sky, makeSky(1440, 820, [quiet]));
  assert.ok(sky.bright.length > 100 && sky.dust.length > 2000);
  for (const s of [...sky.bright, ...sky.dust])
    assert.ok(!(s.x >= quiet.x0 && s.x <= quiet.x1 && s.y >= quiet.y0 && s.y <= quiet.y1));
});

test("joining stars makes one connected figure from inside the box only", () => {
  const { bright } = makeSky(1440, 820);
  const box = { x0: 700, y0: 100, x1: 1100, y1: 500 };
  const lines = connect(bright, box);
  assert.ok(lines.length >= 4 && lines.length <= 10);
  const seen = new Set([lines[0][0]]);
  for (const [from, to] of lines) {
    assert.ok(seen.has(from) && !seen.has(to));
    seen.add(to);
  }
  for (const i of seen) assert.ok(bright[i].x >= 700 && bright[i].x <= 1100 && bright[i].y >= 100 && bright[i].y <= 500);
});

test("fewer than three stars is not a constellation", () => {
  const star = (x: number): Star => ({ x, y: 5, r: 1, alpha: 1, warm: 0, phase: 0 });
  assert.deepEqual(connect([star(1), star(2)], { x0: 0, y0: 0, x1: 10, y1: 10 }), []);
});
