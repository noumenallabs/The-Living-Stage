import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NAVARASA_CATALOG } from "../../src/lib/navarasa/catalog.ts";
import { MAX_BPM, MIN_BPM, TALA_CONFIGS } from "../../src/lib/tala/rhythmEngine.ts";
import {
  RASA_IDS,
  TALA_IDS,
  buildUpdatedUrl,
  hasDeepLinkForIsland,
  parseRasaParam,
  parseTalaParams,
  parseVideoParams,
  resolveVideoTimecode,
} from "../../src/lib/url/studyState.ts";

describe("Shared URL-State Sync Utility (studyState)", () => {
  it("keeps RASA_IDS and TALA_IDS in exact parity with canonical catalogs", () => {
    assert.deepEqual(
      [...RASA_IDS],
      NAVARASA_CATALOG.map((r) => r.id),
    );
    assert.deepEqual([...TALA_IDS], Object.keys(TALA_CONFIGS));
  });

  it("parses valid ?rasa parameters and ignores unknown or empty values", () => {
    assert.equal(parseRasaParam("?rasa=shringara"), 0);
    assert.equal(parseRasaParam("?rasa=karuna"), 2);
    assert.equal(parseRasaParam("?rasa=SHANTA"), 8);
    assert.equal(parseRasaParam("?rasa=unknown"), null);
    assert.equal(parseRasaParam("?rasa="), null);
    assert.equal(parseRasaParam(""), null);
  });

  it("parses and clamps ?tala and ?bpm parameters cleanly", () => {
    assert.deepEqual(parseTalaParams("?tala=teentaal&bpm=120"), {
      talaId: "teentaal",
      bpm: 120,
      hasAny: true,
    });
    assert.deepEqual(parseTalaParams("?tala=misra-chapu"), {
      talaId: "misra-chapu",
      bpm: null,
      hasAny: true,
    });
    assert.deepEqual(parseTalaParams("?rasa=unknown&bpm=999"), {
      talaId: null,
      bpm: MAX_BPM,
      hasAny: true,
    });
    assert.deepEqual(parseTalaParams("?tala=unknown&bpm=5"), {
      talaId: null,
      bpm: MIN_BPM,
      hasAny: true,
    });
    assert.deepEqual(parseTalaParams("?tala=unknown&bpm=abc"), {
      talaId: null,
      bpm: null,
      hasAny: false,
    });
    assert.deepEqual(parseTalaParams(""), {
      talaId: null,
      bpm: null,
      hasAny: false,
    });
  });

  it("parses video ?perf and ?t parameters and rejects negative or non-numeric timecodes", () => {
    assert.deepEqual(parseVideoParams("?perf=kuchipudi&t=42"), { perf: "kuchipudi", t: 42 });
    assert.deepEqual(parseVideoParams("?t=42.8"), { perf: null, t: 42 });
    assert.deepEqual(parseVideoParams("?t=0"), { perf: null, t: 0 });
    assert.deepEqual(parseVideoParams("?t=-5"), { perf: null, t: null });
    assert.deepEqual(parseVideoParams("?t=abc"), { perf: null, t: null });

    // Multi-performance scoping (theatre page)
    assert.equal(resolveVideoTimecode("?perf=kuchipudi&t=42", "kuchipudi"), 42);
    assert.equal(resolveVideoTimecode("?perf=kuchipudi&t=42", "kathakali"), null);
    assert.equal(resolveVideoTimecode("?t=42", "kuchipudi"), null);

    // Single-performance page (tradition dossier)
    assert.equal(resolveVideoTimecode("?t=42"), 42);
    assert.equal(resolveVideoTimecode("?t=-10"), null);
  });

  it("detects deep links for LazyIsland immediate hydration", () => {
    assert.equal(hasDeepLinkForIsland("navarasa", "?rasa=karuna"), true);
    assert.equal(hasDeepLinkForIsland("navarasa", "?rasa=unknown"), false);
    assert.equal(hasDeepLinkForIsland("navarasa", ""), false);

    assert.equal(hasDeepLinkForIsland("tala", "?tala=teentaal&bpm=120"), true);
    assert.equal(hasDeepLinkForIsland("tala", "?bpm=100"), true);
    assert.equal(hasDeepLinkForIsland("tala", "?tala=unknown&bpm=abc"), false);
    assert.equal(hasDeepLinkForIsland("tala", ""), false);

    assert.equal(hasDeepLinkForIsland("atmosphere", "?rasa=karuna&tala=adi"), false);
  });

  it("builds updated URLs while preserving unrelated parameters and hashes", () => {
    assert.equal(
      buildUpdatedUrl("https://example.org/en/tala/?foo=1#top", { tala: "teentaal", bpm: "120" }),
      "https://example.org/en/tala/?foo=1&tala=teentaal&bpm=120#top",
    );
    assert.equal(
      buildUpdatedUrl("https://example.org/en/theatre/?perf=kuchipudi&t=42", { perf: null, t: null }, "perf-odissi"),
      "https://example.org/en/theatre/#perf-odissi",
    );
  });
});
