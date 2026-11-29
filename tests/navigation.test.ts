import assert from "node:assert/strict";
import { test } from "node:test";
import { sitePath, slideType } from "../src/lib/navigation.ts";

test("tabs to the right slide forward, tabs to the left slide back", () => {
  assert.equal(slideType("/explore", "/visa"), "nav-forward");
  assert.equal(slideType("/services", "/explore"), "nav-back");
  assert.equal(slideType("/about", "/"), "nav-back");
  assert.equal(slideType("/trip/demo", "/plan?destination=goa"), "nav-back");
  assert.equal(slideType("/", "/destinations/goa"), "nav-forward");
  assert.equal(slideType("/credits", "/about#contact"), "nav-back");
});

test("a regenerated home page's /index address still reads as the home page", () => {
  assert.equal(sitePath("/index"), "/");
  assert.equal(sitePath("/"), "/");
  assert.equal(sitePath("/visa"), "/visa");
  assert.equal(sitePath("/indexes"), "/indexes");
  assert.equal(sitePath("/destinations/index"), "/destinations/index");
});
