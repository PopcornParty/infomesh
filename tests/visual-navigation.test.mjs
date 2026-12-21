import test from "node:test";
import assert from "node:assert/strict";
import { navigationDirection } from "../navigation.js";
import { readFile } from "node:fs/promises";

test("the starfield is background-only and named panels are the navigable objects", async () => {
  const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
  const cardStart = app.indexOf("function makeInfoCard(node)");
  const cardEnd = app.indexOf("function makeUrlPlaque", cardStart);
  const cardFactory = app.slice(cardStart, cardEnd);
  const starsStart = app.indexOf("function addUniverseStars()");
  const starsEnd = app.indexOf("function init()", starsStart);
  const starsFactory = app.slice(starsStart, starsEnd);
  assert.ok(cardFactory.includes("new THREE.BoxGeometry"));
  assert.ok(!cardFactory.includes("makeIconOrb(node)"));
  assert.ok(starsFactory.includes("new THREE.Points"));
  assert.ok(!starsFactory.includes("nodeId"));
});

test("navigation uses cursor-directed zoom and eased camera travel", async () => {
  const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
  assert.ok(app.includes("controls.zoomToCursor=true"));
  assert.ok(app.includes("isZoomReady(targetGap,node.kind)"));
  assert.ok(!app.includes("isZoomReady(cameraGap,node.kind)"));
  assert.ok(app.includes("function beginTravel(node)"));
  assert.ok(app.includes("function updateTravel(now)"));
  assert.ok(app.includes("camera.position.lerpVectors"));
  assert.ok(app.includes("controls.target.lerpVectors"));
  assert.ok(app.includes("controls.enabled=false"));
});

test("every hierarchy level has a deliberate depth gap", async () => {
  const nav = await import("../navigation.js");
  const depths = ["SUBCATEGORY","WEBSITE","PAGE","SECTION","PARAGRAPH"].map(k => nav.LAYER_DEPTH[k]);
  assert.ok(depths.every((v,i) => i===0 || depths[i-1] > v));
  assert.ok(depths.every(v => v >= 5));
});

test("deeper layers are placed in front of the camera, never behind it", () => {
  const forward = navigationDirection({x:0,y:0,z:10},{x:0,y:0,z:0});
  assert.deepEqual(forward,[0,0,-1]);
  const diagonal = navigationDirection({x:2,y:3,z:4},{x:5,y:7,z:8});
  assert.ok(diagonal[0] > 0 && diagonal[1] > 0 && diagonal[2] > 0);
  assert.ok(Math.abs(Math.hypot(...diagonal)-1) < 1e-10);
});
