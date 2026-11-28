import assert from "node:assert/strict";
import { test } from "node:test";
import { slideType } from "../src/lib/navigation.ts";

test("tabs to the right slide forward, tabs to the left slide back", () => {
  assert.equal(slideType("/explore", "/visa"), "nav-forward");
  assert.equal(slideType("/services", "/explore"), "nav-back");
  assert.equal(slideType("/about", "/"), "nav-back");
  assert.equal(slideType("/trip/demo", "/plan?destination=goa"), "nav-back");
  assert.equal(slideType("/", "/destinations/goa"), "nav-forward");
  assert.equal(slideType("/credits", "/about#contact"), "nav-back");
});
