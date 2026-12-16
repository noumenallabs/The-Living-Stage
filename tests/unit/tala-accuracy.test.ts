import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { TALA_CONFIGS, classifyBeat, type TalaId } from "../../src/lib/tala/rhythmEngine.ts";
import { strokeForBol } from "../../src/lib/tala/strokes.ts";

describe("Tala structures", () => {
  it("places Misra Chapu claps on 1, 4 and 6 (3 + 2 + 2)", () => {
    const spec = TALA_CONFIGS["misra-chapu"];
    assert.deepEqual(spec.angas, [3, 2, 2]);
    assert.equal(spec.angaNotation, "3 + 2 + 2");
    const claps = [0, 1, 2, 3, 4, 5, 6].filter((i) => classifyBeat(spec, i) !== "beat");
    assert.deepEqual(claps, [0, 3, 5]);
  });

  it("uses full 6-beat Chatusra Jati Rupaka (O I₄ · 2 + 4)", () => {
    const spec = TALA_CONFIGS.rupaka;
    assert.equal(spec.beats, 6);
    assert.deepEqual(spec.angas, [2, 4]);
    assert.equal(spec.angaNotation, "O I₄ · 2 + 4");
    assert.equal(classifyBeat(spec, 0), "sam");
    assert.equal(classifyBeat(spec, 2), "tali");
  });

  it("matches content/talas.json beats and angas with rhythmEngine.ts", () => {
    const talasJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "talas.json"), "utf8")) as Array<{
      id: TalaId;
      beats: number;
      angas: number[];
    }>;
    for (const item of talasJson) {
      const cfg = TALA_CONFIGS[item.id];
      assert.ok(cfg, `Missing rhythmEngine config for ${item.id}`);
      assert.equal(cfg.beats, item.beats, `${item.id}: beats mismatch`);
      assert.deepEqual([...cfg.angas], item.angas, `${item.id}: angas mismatch`);
    }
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
