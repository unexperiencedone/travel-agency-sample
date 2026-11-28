import assert from "node:assert/strict";
import { test } from "node:test";
import { bounceAt, distanceAt, entryPath, entryRotation, foldAt, FLIGHT_END, SETTLE_END } from "../src/lib/entry.ts";

const steps = Array.from({ length: 201 }, (_, i) => i / 200);

test("the flight only moves forward and ends exactly at the landing spot", () => {
  steps.slice(1).forEach((t, i) => assert.ok(distanceAt(t) >= distanceAt(steps[i]!)));
  assert.deepEqual([distanceAt(0), distanceAt(FLIGHT_END), distanceAt(1)], [0, 1, 1]);
  assert.match(entryPath(1440, 900), /0 0$/);
});

test("the curve has no kinks where its pieces join", () => {
  for (const [vw, vh] of [[360, 640], [1440, 900]] as const) {
    const n = entryPath(vw, vh).match(/-?\d+/g)!.map(Number);
    for (const join of [6, 12]) {
      const p = (i: number) => [n[i]!, n[i + 1]!] as const;
      const [ax, ay] = p(join - 2), [bx, by] = p(join), [cx, cy] = p(join + 2);
      const bend = Math.abs(Math.atan2(by - ay, bx - ax) - Math.atan2(cy - by, cx - bx));
      assert.ok(Math.min(bend, 2 * Math.PI - bend) < 0.06, `bend ${bend} at ${join} for ${vw}`);
    }
  }
});

test("the sheet stays folded until Pip has landed, then opens fully", () => {
  assert.equal(foldAt(SETTLE_END), 1);
  assert.equal(foldAt(1), 0);
  assert.equal(bounceAt(0.3), 0);
  assert.equal(bounceAt(1), 0);
});

test("the nose flares to the resting pose on landing", () => {
  assert.equal(entryRotation(-20, 1), 0);
  assert.equal(entryRotation(137, 0), 180 - 360);
});
