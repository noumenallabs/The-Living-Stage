import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  loadAllTraditions,
  loadTraditionById,
  loadAllMudras,
  loadAllTalas,
  loadAllStudies,
  loadStudyById,
  loadAllSources,
  loadAllLicences,
  loadAllMedia,
  getMediaById,
  isStudyRevoked,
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

  it("loads all 16 Abhinaya Darpana mudras with non-ai-concept media only", () => {
    const mudras = loadAllMudras();
    assert.equal(mudras.length, 16);
    for (const m of mudras) {
      const media = getMediaById(m.mediaId);
      assert.ok(media, `Missing media ${m.mediaId} for mudra ${m.id}`);
      assert.notEqual(media.origin, "ai-concept", `Mudra ${m.id} must never use ai-concept media`);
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

  it("enforces rights revocation on fixture-revoked and any revoked licence while allowing fixture-active", () => {
    const studies = loadAllStudies();
    assert.ok(studies.length >= 2);

    const revoked = loadStudyById("fixture-revoked");
    const active = loadStudyById("fixture-active");
    assert.ok(revoked, "fixture-revoked study must exist");
    assert.ok(active, "fixture-active study must exist");

    assert.equal(isStudyRevoked(revoked), true, "fixture-revoked must be revoked");
    assert.equal(isStudyRevoked(active), false, "fixture-active must be active");

    // Synthetic revoked licence check
    assert.equal(
      isStudyRevoked(active, {
        id: "lic-test",
        licensor: "Test",
        performers: [{ name: "Artist", role: "dancer" }],
        guruOrInstitution: "Inst",
        scope: { routes: ["/study"], territories: ["worldwide"] },
        consentDocId: "DOC-1",
        revocable: true,
        state: "revoked",
        revokedOn: "2026-11-01",
      }),
      true,
      "Any study with a revoked licence must report revoked"
    );
  });

  it("registers all media items and sources cleanly", () => {
    const media = loadAllMedia();
    const sources = loadAllSources();
    const licences = loadAllLicences();
    assert.ok(media.length >= 13);
    assert.ok(sources.length >= 5);
    assert.ok(licences.length >= 1);
  });
});
