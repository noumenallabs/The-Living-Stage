import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  TALA_IDS,
  TALA_CONFIGS,
  clampBpm,
  beatIntervalMs,
  advanceBeat,
  classifyBeat,
} from "../../src/lib/tala/rhythmEngine.ts";
import { angas, dur, talaDelay } from "../../src/styles/motion.ts";

describe("Tala Rhythm Engine & Motion Timing", () => {
  it("defines all 5 classical talas with matching angas and bol syllables", () => {
    assert.deepEqual(TALA_IDS, ["adi", "rupaka", "misra-chapu", "khanda-chapu", "teentaal"]);
    assert.equal(Object.keys(TALA_CONFIGS).length, 5);
    assert.deepEqual(Object.keys(TALA_CONFIGS), [...TALA_IDS]);
    for (const [id, cfg] of Object.entries(TALA_CONFIGS)) {
      const sum = cfg.angas.reduce((a, b) => a + b, 0);
      assert.equal(sum, cfg.beats, `${id}: angas sum must equal beats`);
      assert.equal(cfg.bols.length, cfg.beats, `${id}: bols length must equal beats`);
    }
  });

  it("classifies Teentaal (16) Sam, Tali (5, 13), and Khali (9) beats accurately", () => {
    const teentaal = TALA_CONFIGS.teentaal;
    assert.equal(classifyBeat(teentaal, 0), "sam");
    assert.equal(classifyBeat(teentaal, 4), "tali"); // 5th matra
    assert.equal(classifyBeat(teentaal, 8), "khali"); // 9th matra
    assert.equal(classifyBeat(teentaal, 12), "tali"); // 13th matra
    assert.equal(classifyBeat(teentaal, 1), "beat");
    assert.equal(classifyBeat(teentaal, 15), "beat");
  });

  it("classifies Adi Tala (8) Sam and Drutam anga starts accurately", () => {
    const adi = TALA_CONFIGS.adi;
    assert.equal(classifyBeat(adi, 0), "sam");
    assert.equal(classifyBeat(adi, 4), "tali");
    assert.equal(classifyBeat(adi, 6), "tali");
    assert.equal(classifyBeat(adi, 2), "beat");
  });

  it("clamps BPM, computes exact beat intervals, and wraps beat indices cyclically", () => {
    assert.equal(clampBpm(10), 36);
    assert.equal(clampBpm(400), 220);
    assert.equal(clampBpm(96), 96);
    assert.equal(beatIntervalMs(60), 1000);
    assert.equal(beatIntervalMs(120), 500);
    assert.equal(advanceBeat(15, 16), 0);
    assert.equal(advanceBeat(3, 8), 4);
  });

  it("computes talaDelay with extra step gaps strictly at anga boundaries", () => {
    const step = dur.d2 / 2;
    assert.equal(talaDelay(0, angas.adi), 0);
    assert.equal(talaDelay(3, angas.adi), 3 * step);
    assert.equal(talaDelay(4, angas.adi), 5 * step); // +1 gap after 4-beat Laghu
    assert.equal(talaDelay(6, angas.adi), 8 * step); // +2 gaps after Laghu + Drutam
  });
});
