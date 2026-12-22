import assert from "node:assert/strict";
import { test } from "node:test";
import { makeSky } from "../lib/stars";

const quiet = { x0: 40, y0: 100, x1: 640, y1: 420 };

test("the sky is the same on every visit and leaves room for text", () => {
  const sky = makeSky(1440, 820, [quiet]);
  assert.deepEqual(sky, makeSky(1440, 820, [quiet]));
  assert.ok(sky.bright.length > 100 && sky.dust.length > 2000);
  for (const s of [...sky.bright, ...sky.dust])
    assert.ok(!(s.x >= quiet.x0 && s.x <= quiet.x1 && s.y >= quiet.y0 && s.y <= quiet.y1));
});
