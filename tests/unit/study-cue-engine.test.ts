import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  clampTimeMs,
  computeProgressRatio,
  getActiveAnnotations,
  getActiveLyricWordIndex,
  resolveStudyPlaybackState,
  formatTimecode,
} from "../../src/lib/theatre/cueEngine.ts";
import { loadStudyById } from "../../src/lib/content/loader.ts";

describe("Performance Theatre Cue & Rights Engine", () => {
  it("clamps invalid, negative, and out-of-range timestamps safely", () => {
    assert.equal(clampTimeMs(-1000, 60000), 0);
    assert.equal(clampTimeMs(999999, 60000), 60000);
    assert.equal(clampTimeMs(Number.NaN, 60000), 0);
    assert.equal(clampTimeMs(14000, 60000), 14000);
    assert.equal(computeProgressRatio(30000, 60000), 0.5);
    assert.equal(computeProgressRatio(100, 0), 0);
  });

  it("returns >= 2 overlapping moment cues at 00:14 (14000ms) and 00:52 (52000ms)", () => {
    const study = loadStudyById("fixture-active")!;
    const at14 = getActiveAnnotations(study.annotations, 14000);
    const at52 = getActiveAnnotations(study.annotations, 52000);

    assert.ok(at14.length >= 3, `Expected overlapping cues at 14s, got ${at14.length}`);
    assert.ok(at14.some((a) => a.layer === "mudra"), "14s should include mudra cue");
    assert.ok(at14.some((a) => a.layer === "context"), "14s should include context cue");
    assert.ok(at14.some((a) => a.layer === "lyric"), "14s should include lyric cue");

    assert.ok(at52.length >= 3, `Expected overlapping cues at 52s, got ${at52.length}`);
    assert.ok(at52.some((a) => a.layer === "mudra"), "52s should include mudra cue");
    assert.ok(at52.some((a) => a.layer === "context"), "52s should include context cue");
  });

  it("computes word-progression highlight index accurately within a lyric span", () => {
    const text = "Bala Gopala Krishna pahi pahi"; // 5 words
    assert.equal(getActiveLyricWordIndex(text, 0, 10000, -1), -1);
    assert.equal(getActiveLyricWordIndex(text, 0, 10000, 10001), -1);
    assert.equal(getActiveLyricWordIndex(text, 0, 10000, 0), 0);
    assert.equal(getActiveLyricWordIndex(text, 0, 10000, 4500), 2);
    assert.equal(getActiveLyricWordIndex(text, 0, 10000, 9999), 4);
  });

  it("suppresses media playback on revoked studies while keeping transcripts and sources accessible", () => {
    const revoked = resolveStudyPlaybackState(true);
    assert.equal(revoked.mediaAllowed, false);
    assert.equal(revoked.showPlacard, true);
    assert.equal(revoked.transcriptAccessible, true);
    assert.equal(revoked.sourcesAccessible, true);

    const active = resolveStudyPlaybackState(false);
    assert.equal(active.mediaAllowed, true);
    assert.equal(active.showPlacard, false);
    assert.equal(active.transcriptAccessible, true);
    assert.equal(active.sourcesAccessible, true);
  });

  it("formats millisecond timecodes cleanly as MM:SS", () => {
    assert.equal(formatTimecode(0), "00:00");
    assert.equal(formatTimecode(14000), "00:14");
    assert.equal(formatTimecode(52500), "00:52");
    assert.equal(formatTimecode(65000), "01:05");
  });
});
