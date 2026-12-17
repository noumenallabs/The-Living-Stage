import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  INDIA_VIEWBOX,
  projectLatLon,
  getTraditionPins,
  getIndiaMapGeometry,
} from "../../src/lib/geo/indiaProjection.ts";

describe("India Projection & Survey-of-India Cartography", () => {
  it("projects all 8 tradition origin pins strictly inside the 360x400 viewBox", () => {
    const pins = getTraditionPins();
    assert.equal(pins.length, 8);

    for (const pin of pins) {
      assert.ok(pin.x >= 20 && pin.x <= INDIA_VIEWBOX.width - 20, `${pin.id} x=${pin.x} out of bounds`);
      assert.ok(pin.y >= 20 && pin.y <= INDIA_VIEWBOX.height - 20, `${pin.id} y=${pin.y} out of bounds`);
      assert.ok(Number.isFinite(pin.lat) && Number.isFinite(pin.lon));
    }
  });

  it("preserves real geographic ordering invariants across India", () => {
    const byId = new Map(getTraditionPins().map((p) => [p.id, p]));
    const mohini = byId.get("mohiniyattam")!;
    const kathakali = byId.get("kathakali")!;
    const bharata = byId.get("bharatanatyam")!;
    const kuchipudi = byId.get("kuchipudi")!;
    const odissi = byId.get("odissi")!;
    const kathak = byId.get("kathak")!;
    const manipuri = byId.get("manipuri")!;
    const sattriya = byId.get("sattriya")!;

    // North-south ordering (smaller y = further north)
    assert.ok(kathak.y < kuchipudi.y, "Lucknow must be north of Kuchipudi");
    assert.ok(sattriya.y < odissi.y, "Majuli must be north of Bhubaneswar");
    assert.ok(kuchipudi.y < bharata.y, "Kuchipudi must be north of Thanjavur");
    assert.ok(bharata.y < mohini.y, "Thanjavur must be north of Thiruvananthapuram");

    // West-east ordering (smaller x = further west)
    assert.ok(kathakali.x < bharata.x, "Thrissur must be west of Thanjavur");
    assert.ok(kuchipudi.x < odissi.x, "Kuchipudi must be west of Bhubaneswar");
    assert.ok(odissi.x < manipuri.x, "Bhubaneswar must be west of Imphal");
    assert.ok(kathak.x < sattriya.x, "Lucknow must be west of Majuli");
  });

  it("applies cos(22°) equirectangular aspect scaling consistently", () => {
    const a = projectLatLon(22, 80);
    const b = projectLatLon(22, 81);
    const c = projectLatLon(23, 80);
    const dx = Math.abs(b.x - a.x);
    const dy = Math.abs(a.y - c.y);
    const ratio = dx / dy;
    const expectedCos22 = Math.cos((22 * Math.PI) / 180);
    assert.ok(
      Math.abs(ratio - expectedCos22) < 0.08,
      `Expected dx/dy ≈ cos(22°) (${expectedCos22.toFixed(3)}), got ${ratio.toFixed(3)}`,
    );
  });

  it("loads non-empty Survey-of-India mainland path and island polygons", () => {
    const geo = getIndiaMapGeometry();
    assert.ok(geo.mainlandPath.startsWith("M"), "Mainland path must be valid SVG path");
    assert.ok(geo.mainlandPath.length > 500, "Mainland path should have detailed coastline");
    assert.ok(geo.islands.length >= 5, "Should include Lakshadweep and Andaman & Nicobar islands");
  });
});
