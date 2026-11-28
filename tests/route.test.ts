import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRoute, gutter, lengthAt } from "../src/lib/route.ts";

const input = { width: 1440, viewport: 900, start: { x: 720, y: 1700 }, stops: [{ top: 2000, bottom: 2800 }, { top: 2800, bottom: 3900 }, { top: 3900, bottom: 4000 }] };

test("route keys only move forward, even for short sections", () => {
  for (const width of [360, 1024, 1440]) {
    const segments = buildRoute({ ...input, width });
    assert.equal(segments[0]!.y, input.start.y);
    segments.slice(1).forEach((s, i) => assert.ok(s.y > segments[i]!.y));
    assert.ok(segments.every((s) => !/NaN|Infinity/.test(s.cmd)));
  }
});

test("route zig-zags between both margins", () => {
  const ends = buildRoute(input).map((s) => Number(s.cmd.trim().split(/[ ,]+/).at(-2)));
  assert.ok(ends.includes(gutter(1440)));
  assert.ok(ends.includes(1440 - gutter(1440)));
});

test("no stops means no route", () => assert.deepEqual(buildRoute({ ...input, stops: [] }), []));

test("length lookup interpolates and clamps", () => {
  const keys = [{ y: 100, length: 0 }, { y: 200, length: 50 }, { y: 400, length: 250 }];
  assert.deepEqual([0, 150, 300, 999].map((y) => lengthAt(keys, y)), [0, 25, 150, 250]);
});

test("route ends on the landing pad and never asks for unreachable scroll", () => {
  const segments = buildRoute({ ...input, landing: { x: 720, y: 4300, limit: 4100 } });
  const last = segments.at(-1)!;
  assert.match(last.cmd, /720 4300$/);
  assert.equal(last.y, 4100);
});
