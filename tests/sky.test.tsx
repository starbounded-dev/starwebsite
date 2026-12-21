import "./setup";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, test } from "node:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SkyChart } from "../components/SkyChart";
import { clampBox, inBox, project, RIM, stars } from "../lib/sky";

afterEach(cleanup);
globalThis.fetch = (async () => {
  throw new Error("offline");
}) as typeof fetch;

test("the chart puts midnight at the top, 6 am on the right and noon at the bottom", () => {
  assert.ok(project(800, 0).y < 0 && project(800, 0).x === 0);
  assert.ok(project(800, 360).x > 0);
  assert.ok(project(800, 720).y > 0);
  assert.ok(Math.hypot(stars[0].x, stars[0].y) < Math.hypot(stars[stars.length - 1].x, stars[stars.length - 1].y));
});

test("every star is on the chart and has a published subject on the same row", () => {
  const subjects = JSON.parse(readFileSync("public/sky.json", "utf8"));
  assert.equal(subjects.length, stars.length);
  assert.equal(inBox({ x0: -RIM, y0: -RIM, x1: RIM, y1: RIM }).length, stars.length);
});

test("bounds keep their size and stay on the chart", () => {
  assert.deepEqual(clampBox({ x0: 900, y0: -1200, x1: 1300, y1: -1000 }), { x0: 600, y0: -1000, x1: 1000, y1: -800 });
});

test("views and arrow keys move the bounds and update the readout, without subjects loaded", async () => {
  const user = userEvent.setup();
  render(<SkyChart />);
  const count = () => document.querySelector(".sky-summary strong")?.textContent;
  const midnight = count();
  await user.click(screen.getByRole("button", { name: "Everything" }));
  assert.equal(count(), `${stars.length.toLocaleString("en-US")} commits`);
  assert.equal(screen.getByRole("button", { name: "Everything" }).getAttribute("aria-pressed"), "true");
  await user.click(screen.getByRole("button", { name: "Around midnight" }));
  assert.equal(count(), midnight);
  const bounds = screen.getByRole("group", { name: /^Bounds/ });
  const x = () => Number(bounds.querySelector("rect")?.getAttribute("x"));
  const before = x();
  fireEvent.keyDown(bounds, { key: "ArrowRight" });
  assert.equal(x(), before + 50);
  assert.equal(within(document.body).getAllByRole("listitem").length, 4);
});
