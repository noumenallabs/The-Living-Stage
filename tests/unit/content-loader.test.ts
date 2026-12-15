import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  loadAllTraditions,
  loadTraditionById,
  loadAllMudras,
  loadAllTalas,
  loadAllSources,
  loadAllLicences,
  loadAllMedia,
  getMediaById,
  resolveClaim,
} from "../../src/lib/content/loader.ts";

describe("Content Loader & Governance Contracts", () => {
  it("loads all 8 Sangeet Natak Akademi traditions with valid bilingual fields and resolved claims", () => {
    const traditions = loadAllTraditions();
    assert.equal(traditions.length, 8);

    const ids = new Set(traditions.map((t) => t.id));
    for (const expected of [
      "kuchipudi",
      "bharatanatyam",
      "kathak",
      "odissi",
      "kathakali",
      "mohiniyattam",
      "manipuri",
      "sattriya",
    ]) {
      assert.ok(ids.has(expected as never), `Missing tradition ${expected}`);
      const t = loadTraditionById(expected);
      assert.ok(t, `loadTraditionById failed for ${expected}`);
      assert.ok(t.name.en.length > 0 && t.name.te.length > 0);
      assert.ok(t.region.en.length > 0 && t.region.te.length > 0);
      assert.ok(t.overview.length > 0, `${expected} must have overview claims`);

      for (const claimId of [...t.overview, ...t.texts, ...t.instruments, ...t.repertoire, ...t.lineage]) {
        const claim = resolveClaim(claimId);
        assert.ok(claim, `Unresolved claim ${claimId} on ${expected}`);
        assert.ok(claim.citations.length >= 1, `Claim ${claimId} needs >= 1 citation`);
        assert.ok(!claim.text.en.includes("[object Object]"));
        assert.ok(!claim.text.te.includes("[object Object]"));
      }
    }
  });

  it("loads all 16 Abhinaya Darpana mudras; any picture attached to one is never ai-concept", () => {
    const mudras = loadAllMudras();
    assert.equal(mudras.length, 16);
    for (const m of mudras) {
      // Mudras are drawn glyphs now (spec v11 3.2), so mediaId is optional; when present it must resolve to a real picture.
      if (m.mediaId) {
        const media = getMediaById(m.mediaId);
        assert.ok(media, `Missing media ${m.mediaId} for mudra ${m.id}`);
        assert.notEqual(media.origin, "ai-concept", `Mudra ${m.id} must never use ai-concept media`);
      }
      assert.ok(m.viniyoga.length >= 1);
      for (const cid of m.viniyoga) {
        assert.ok(resolveClaim(cid), `Missing viniyoga claim ${cid}`);
      }
    }
  });

  it("loads all 5 classical talas with anga sums strictly equal to beat counts", () => {
    const talas = loadAllTalas();
    assert.equal(talas.length, 5);
    for (const t of talas) {
      const sum = t.angas.reduce((acc, v) => acc + v, 0);
      assert.equal(sum, t.beats, `Tala ${t.id} angas sum ${sum} != beats ${t.beats}`);
    }
  });

  it("registers all media items and sources cleanly", () => {
    const media = loadAllMedia();
    const sources = loadAllSources();
    const licences = loadAllLicences();
    // Spec v11 3.2-3.3: the AI dancer pictures are gone; only the mood plate (stage-plate) remains.
    assert.ok(media.some((m) => m.id === "stage-plate"));
    // The only AI image allowed is mood art with no person in it; licensed or commissioned photos may be added later.
    assert.ok(media.filter((m) => m.origin === "ai-concept").every((m) => m.id === "stage-plate"));
    assert.ok(sources.length >= 5);
    assert.ok(licences.length >= 1);
  });
});
