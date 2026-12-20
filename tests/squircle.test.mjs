import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSuperellipseSvgPath,
  evaluateCurvatureProfile,
  generateCornerCode,
} from "../lib/squircleEngine.js";
import { BUILTIN_SHAPES } from "../lib/presets.js";

test("buildSuperellipseSvgPath produces closed SVG path for squircle and bevel", () => {
  const squirclePath = buildSuperellipseSvgPath(300, 220, 48, "squircle", 2.0);
  assert.ok(squirclePath.startsWith("M 0 48.00"));
  assert.ok(squirclePath.endsWith("Z"));

  const bevelPath = buildSuperellipseSvgPath(300, 220, 32, "bevel", 0.5);
  assert.ok(bevelPath.endsWith("Z"));
});

test("evaluateCurvatureProfile scores squircle continuity higher than round", () => {
  const sq = evaluateCurvatureProfile(BUILTIN_SHAPES[0]);
  const round = evaluateCurvatureProfile({ ...BUILTIN_SHAPES[0], shape: "round" });
  assert.ok(sq.g2Continuity > round.g2Continuity);
});

test("generateCornerCode emits @supports corner-shape and SVG clip-path fallback", () => {
  const bundle = generateCornerCode(BUILTIN_SHAPES[1]);
  assert.match(bundle.css, /corner-shape:\s*superellipse\(2\.6\)/);
  assert.match(bundle.css, /@supports not \(corner-shape:/);
  assert.match(bundle.css, /clip-path:\s*path\(/);
  assert.match(bundle.tailwind, /\[corner-shape:superellipse\(2\.6\)\]/);
});
