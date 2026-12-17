import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  loadAllTraditions,
  loadTraditionById,
  loadRoom,
  loadAllRooms,
  loadAllMudras,
  loadAllTalas,
  loadAllSources,
  loadAllMedia,
  loadMakingOf,
  getMediaById,
  getSourceById,
  collectSourcesForRoom,
  collectSources,
} from "../../src/lib/content/loader.ts";
import { Room } from "../../src/content/schema.ts";

const TRADITION_IDS = [
  "kuchipudi",
  "bharatanatyam",
  "kathak",
  "odissi",
  "kathakali",
  "mohiniyattam",
  "manipuri",
  "sattriya",
];

describe("Content Loader & Governance Contracts (spec v11 4.4)", () => {
  it("loads all 8 traditions with bilingual names and regions", () => {
    const traditions = loadAllTraditions();
    assert.equal(traditions.length, 8);
    for (const expected of TRADITION_IDS) {
      const t = loadTraditionById(expected);
      assert.ok(t, `loadTraditionById failed for ${expected}`);
      assert.ok(t.name.en.length > 0 && t.name.te.length > 0);
      assert.ok(t.region.en.length > 0 && t.region.te.length > 0);
    }
  });

  it("every tradition has exactly one room, and every room belongs to a tradition", () => {
    const rooms = loadAllRooms();
    assert.equal(rooms.length, 8);
    for (const expected of TRADITION_IDS) {
      assert.ok(loadTraditionById(expected), `Missing tradition ${expected}`);
      assert.equal(rooms.filter((r) => r.id === expected).length, 1, `${expected} needs exactly one room`);
      assert.ok(loadRoom(expected), `Missing room for ${expected}`);
    }
  });

  it("every room's sources resolve, and every room cites at least three distinct sources", () => {
    for (const room of loadAllRooms()) {
      const cited = new Set<string>();
      for (const section of room.sections) {
        for (const p of section.paragraphs) {
          for (const sr of p.sources) {
            assert.ok(getSourceById(sr.sourceId), `Unresolved source ${sr.sourceId} in room ${room.id}`);
            assert.ok(sr.locator.length > 0, `Empty locator in room ${room.id}`);
            cited.add(sr.sourceId);
          }
        }
      }
      assert.ok(cited.size >= 3, `Room ${room.id} cites ${cited.size} distinct sources; needs at least 3`);
    }
  });

  it("collectSourcesForRoom numbers sources in first-cited order, with distinct locators", () => {
    const room = loadRoom("odissi");
    assert.ok(room);
    const entries = collectSourcesForRoom(room);
    assert.ok(entries.length >= 3);
    assert.deepEqual(
      entries.map((e) => e.number),
      entries.map((_, i) => i + 1),
    );
    const first = room.sections[0]!.paragraphs[0]!.sources[0]!.sourceId;
    assert.equal(entries[0]!.source.id, first);
    for (const e of entries) {
      assert.equal(new Set(e.locators).size, e.locators.length, `duplicate locators for ${e.source.id}`);
    }
  });

  it("a checked room without checked and teChecked fails Room.safeParse", () => {
    const base = {
      id: "odissi",
      status: "checked",
      sections: [
        {
          id: "origins",
          heading: { en: "Origins", te: "" },
          paragraphs: [{ text: { en: "x", te: "" }, sources: [{ sourceId: "coomaraswamy-1917", locator: "p. 1" }] }],
        },
      ],
    };
    assert.equal(Room.safeParse(base).success, false);
    assert.equal(Room.safeParse({ ...base, checked: { by: "Advisor", on: "2026-12-01" } }).success, false);
    const full = {
      ...base,
      checked: { by: "Advisor", on: "2026-12-01" },
      teChecked: { by: "Telugu reader", on: "2026-12-02" },
    };
    assert.equal(Room.safeParse(full).success, true);
    assert.equal(Room.safeParse({ ...base, status: "draft" }).success, true);
  });

  it("a room rejects unknown keys and empty sections", () => {
    assert.equal(Room.safeParse({ id: "odissi", status: "draft", sections: [], extra: 1 }).success, false);
  });

  it("loads all 16 Abhinaya Darpana mudras with resolved meanings and sources", () => {
    const mudras = loadAllMudras();
    assert.equal(mudras.length, 16);
    for (const m of mudras) {
      assert.ok(m.meaning.en.length > 0, `Mudra ${m.id} needs an English meaning`);
      assert.ok(!m.meaning.en.includes("[object Object]"));
      assert.ok(m.sources.length >= 1, `Mudra ${m.id} needs a source`);
      for (const sr of m.sources) {
        assert.ok(getSourceById(sr.sourceId), `Unresolved source ${sr.sourceId} on mudra ${m.id}`);
        assert.ok(sr.locator.length > 0);
      }
      // Mudras are drawn glyphs now (spec v11 3.2), so mediaId is optional; when present it must resolve to a real picture.
      if (m.mediaId) {
        const media = getMediaById(m.mediaId);
        assert.ok(media, `Missing media ${m.mediaId} for mudra ${m.id}`);
        assert.notEqual(media.origin, "ai-concept", `Mudra ${m.id} must never use ai-concept media`);
      }
    }
    // Every mudra cites the Abhinaya Darpana text, so the mudra page has one numbered source.
    const entries = collectSources(mudras.flatMap((m) => m.sources));
    assert.equal(entries.length, 1);
    assert.equal(entries[0]!.source.id, "coomaraswamy-1917");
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
    // Spec v11 3.2-3.3: the AI dancer pictures are gone; only the mood plate (stage-plate) remains.
    assert.ok(media.some((m) => m.id === "stage-plate"));
    assert.ok(media.filter((m) => m.origin === "ai-concept").every((m) => m.id === "stage-plate"));
    assert.ok(sources.length >= 5);
  });

  it("loads making-of page with draft design specimen covering all policy moments", () => {
    const makingOf = loadMakingOf();
    assert.equal(makingOf.specimen.status, "draft");
    assert.equal(makingOf.specimen.paperCard.swatches.length, 4);
    assert.equal(makingOf.specimen.stageCard.swatches.length, 4);
    assert.equal(makingOf.specimen.motion.moments.length, 6);
  });
});
