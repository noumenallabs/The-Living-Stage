import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { NAVARASA_CATALOG, getRasaByKey, stepRasaIndex } from "../../src/lib/navarasa/catalog.ts";
import {
  LOCALES,
  isValidLocale,
  normalizeLocale,
  getStrings,
  formatOpenTradition,
} from "../../src/lib/i18n/strings.ts";

describe("Navarasa Catalog & Bilingual i18n Parity", () => {
  it("contains all 9 canonical Natya Shastra rasas with valid keyboard 1–9 mapping", () => {
    assert.equal(NAVARASA_CATALOG.length, 9);
    for (let i = 1; i <= 9; i++) {
      const r = getRasaByKey(String(i));
      assert.ok(r, `Key ${i} must resolve to a rasa`);
      assert.equal(r.index, i);
      assert.ok(r.name.en.length > 0 && r.name.te.length > 0);
      assert.ok(r.sthayibhava.en.length > 0 && r.sthayibhava.te.length > 0);
      assert.ok(r.traditionName.en.length > 0 && r.traditionName.te.length > 0);
      assert.equal(r.rgb.length, 3);
      for (const ch of r.rgb) {
        assert.ok(ch >= 0 && ch <= 255);
      }
    }
    assert.equal(getRasaByKey("0"), null);
    assert.equal(getRasaByKey("a"), null);
  });

  it("covers all eight classical dance traditions including sattriya with localized names matching content/traditions", () => {
    const traditionsDir = path.join(process.cwd(), "content", "traditions");
    const traditionMap = new Map<string, { en: string; te: string }>();
    for (const file of fs.readdirSync(traditionsDir)) {
      if (!file.endsWith(".json")) continue;
      const data = JSON.parse(fs.readFileSync(path.join(traditionsDir, file), "utf8")) as {
        id: string;
        name: { en: string; te: string };
      };
      traditionMap.set(data.id, data.name);
    }

    assert.equal(traditionMap.size, 8);
    const catalogTraditionIds = new Set(NAVARASA_CATALOG.map((r) => r.traditionId));
    assert.ok(catalogTraditionIds.has("sattriya"), "NAVARASA_CATALOG must include sattriya");
    for (const [id, name] of traditionMap) {
      assert.ok(catalogTraditionIds.has(id), `NAVARASA_CATALOG must cover tradition "${id}"`);
      const matches = NAVARASA_CATALOG.filter((r) => r.traditionId === id);
      for (const entry of matches) {
        assert.deepEqual(
          entry.traditionName,
          name,
          `Localized traditionName for "${entry.id}" must match content/traditions/${id}.json`,
        );
      }
    }
  });

  it("formats localized tradition dossier links while preserving generic openTradition", () => {
    assert.equal(formatOpenTradition("en", "Kuchipudi"), "Open Kuchipudi Dossier");
    assert.equal(formatOpenTradition("en", "Sattriya"), "Open Sattriya Dossier");
    assert.equal(formatOpenTradition("te", "కూచిపూడి"), "కూచిపూడి సంప్రదాయ వివరాలు");
    assert.equal(formatOpenTradition("te", "సత్త్రీయ"), "సత్త్రీయ సంప్రదాయ వివరాలు");
    assert.equal(getStrings("en").openTradition, "Open Tradition Dossier");
    assert.equal(getStrings("te").openTradition, "సంప్రదాయ వివరాలు");
  });

  it("steps rasa index cyclically with ArrowLeft / ArrowRight", () => {
    assert.equal(stepRasaIndex(0, -1), 8);
    assert.equal(stepRasaIndex(8, 1), 0);
    assert.equal(stepRasaIndex(2, 1), 3);
  });

  it("enforces complete EN / TE UI dictionary key parity and verified Telugu terms", () => {
    assert.deepEqual([...LOCALES], ["en", "te"]);
    assert.equal(isValidLocale("en"), true);
    assert.equal(isValidLocale("te"), true);
    assert.equal(isValidLocale("fr"), false);
    assert.equal(normalizeLocale("fr"), "en");

    const en = getStrings("en");
    const te = getStrings("te");
    assert.deepEqual(Object.keys(en).sort(), Object.keys(te).sort());
    for (const [k, v] of Object.entries(en)) {
      assert.ok(v.trim().length > 0, `English dictionary key "${k}" must be non-empty`);
    }
    for (const [k, v] of Object.entries(te)) {
      assert.ok(v.trim().length > 0, `Telugu dictionary key "${k}" must be non-empty`);
    }
    for (const key of [
      "islandLoadError",
      "retryLabel",
      "embedLoadError",
      "embedReturnPoster",
      "talaAudioUnsupported",
      "talaCycleLoadError",
      "talaMutedHint",
    ] as const) {
      assert.ok(en[key].trim().length > 0, `en.${key} must be defined`);
      assert.ok(te[key].trim().length > 0, `te.${key} must be defined`);
    }
    assert.ok(te.tanpuraLabel.includes("తంబురా"), "Telugu tanpura label must use తంబురా");
    assert.ok(te.motionLabel.includes("చలనం"), "Telugu motion label must use చలనం");
  });
});
