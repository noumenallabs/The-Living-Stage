import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TALA_CONFIGS, classifyBeat } from "../../src/lib/tala/rhythmEngine.ts";
import { strokeForBol } from "../../src/lib/tala/strokes.ts";

describe("Tala structures", () => {
  it("places Misra Chapu claps on 1, 4 and 6 (3 + 2 + 2)", () => {
    const spec = TALA_CONFIGS["misra-chapu"];
    assert.deepEqual(spec.angas, [3, 2, 2]);
    assert.equal(spec.angaNotation, "3 + 2 + 2");
    const claps = [0, 1, 2, 3, 4, 5, 6].filter((i) => classifyBeat(spec, i) !== "beat");
    assert.deepEqual(claps, [0, 3, 5]);
  });

  it("uses the corrected Rupaka notation", () => {
    assert.equal(TALA_CONFIGS.rupaka.angaNotation, "O I₄ · 1 + 2");
  });

  it("places Teentaal sam, tali and khali correctly", () => {
    const spec = TALA_CONFIGS.teentaal;
    assert.equal(classifyBeat(spec, 0), "sam");
    assert.equal(classifyBeat(spec, 4), "tali");
    assert.equal(classifyBeat(spec, 12), "tali");
    assert.equal(classifyBeat(spec, 8), "khali");
  });

  it("places Adi sam and tali correctly", () => {
    const spec = TALA_CONFIGS.adi;
    assert.equal(classifyBeat(spec, 0), "sam");
    assert.equal(classifyBeat(spec, 4), "tali");
    assert.equal(classifyBeat(spec, 6), "tali");
  });
});

describe("Bol to stroke mapping", () => {
  it("maps tabla bols to the strokes they are written for", () => {
    assert.deepEqual(strokeForBol("Dha", "hindustani"), ["bassOpen", "trebleRing"]);
    assert.deepEqual(strokeForBol("Dhin", "hindustani"), ["bassOpen", "trebleResonant"]);
    assert.deepEqual(strokeForBol("Tin", "hindustani"), ["trebleResonant"]);
    assert.deepEqual(strokeForBol("Ta", "hindustani"), ["trebleRing"]);
  });

  it("maps mridangam bols to the strokes they are written for", () => {
    assert.deepEqual(strokeForBol("Thom", "carnatic"), ["bassOpen"]);
    assert.deepEqual(strokeForBol("Nam", "carnatic"), ["trebleRing"]);
    assert.deepEqual(strokeForBol("Tha", "carnatic"), ["bassClosed"]);
  });

  it("is case-insensitive and falls back to a closed treble tap for unknown bols", () => {
    assert.deepEqual(strokeForBol("  DHA ", "hindustani"), ["bassOpen", "trebleRing"]);
    assert.deepEqual(strokeForBol("constructor", "carnatic"), ["trebleClosed"]);
    assert.deepEqual(strokeForBol("Zzz", "hindustani"), ["trebleClosed"]);
  });
});
