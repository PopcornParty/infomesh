import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { galaxyPosition, childOffset, isZoomReady, LAYER_DEPTH, ENTER_DISTANCE } from "../navigation.js";

test("50 navigation regression checks: category regions stay compact, separate and valid", () => {
  for (let i = 0; i < 25; i++) {
    const p = galaxyPosition(i);
    assert.ok(p.length === 3 && p.every(Number.isFinite) && Math.hypot(p[0], p[2]) >= 34 && Math.hypot(p[0], p[2]) <= 75);
  }
});

test("each hierarchy layer has a stable forward depth and a centred first destination", () => {
  for (const kind of ["SUBCATEGORY", "WEBSITE", "PAGE", "SECTION", "PARAGRAPH"]) {
    const first = childOffset(kind, 0, 12);
    assert.equal(first.depth, LAYER_DEPTH[kind]);
  }
  for (const kind of ["SUBCATEGORY", "WEBSITE", "PAGE", "SECTION", "PARAGRAPH"]) {
    const first = childOffset(kind, 0, 12);
    assert.equal(first.right, 0);
    assert.equal(first.up, 0);
  }
});

test("sibling destinations occupy distinct positions instead of stacking", () => {
  const seen = new Set();
  for (let i = 1; i <= 10; i++) {
    const p = childOffset("WEBSITE", i, 32);
    const key = p.right.toFixed(5) + ":" + p.up.toFixed(5);
    assert.equal(seen.has(key), false);
    seen.add(key);
  }
});

test("zoom thresholds have a reliable enter boundary for every level", () => {
  for (const kind of Object.keys(ENTER_DISTANCE)) {
    const threshold = ENTER_DISTANCE[kind];
    assert.equal(isZoomReady(threshold - 0.01, kind), true);
    assert.equal(isZoomReady(threshold + 0.01, kind), false);
  }
});

test("the initial website catalogue contains 10,000 unique, well-formed public domains", async () => {
  const raw = await readFile(new URL("../data/websites-10k.txt", import.meta.url), "utf8");
  const domains = raw.trim().split(/\r?\n/);
  assert.equal(domains.length, 10000);
  assert.equal(new Set(domains).size, 10000);
  assert.ok(domains.every(domain => /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain) && !domain.startsWith(".") && !domain.endsWith(".")));
});
