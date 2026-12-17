import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "out");

const EXPECTED_ROUTES = [
  "",
  "/kuchipudi",
  "/mudras",
  "/navarasa",
  "/theatre",
  "/archive",
  "/traditions/kuchipudi",
  "/traditions/bharatanatyam",
  "/traditions/kathak",
  "/traditions/odissi",
  "/traditions/kathakali",
  "/traditions/mohiniyattam",
  "/traditions/manipuri",
  "/traditions/sattriya",
];

function readRouteHtml(locale: "en" | "te", route: string): string {
  const rel = route ? `${locale}${route}/index.html` : `${locale}/index.html`;
  const full = path.join(OUT_DIR, rel);
  assert.ok(fs.existsSync(full), `Missing exported route HTML: ${rel}`);
  return fs.readFileSync(full, "utf8");
}

describe("Static Export Output & Governance Verification (out/)", () => {
  it("exports all 30 bilingual routes with 100% EN/TE parity and zero [object Object] leaks", () => {
    for (const locale of ["en", "te"] as const) {
      for (const route of EXPECTED_ROUTES) {
        const html = readRouteHtml(locale, route);
        assert.ok(!html.includes("[object Object]"), `${locale}${route} leaked [object Object]`);

        // Verify all referenced /media/* images exist as non-empty files in out/
        const imgSrcs = [...html.matchAll(/<img[^>]+src="(\/media\/[^"]+)"/g)].map((m) => m[1]!);
        for (const src of imgSrcs) {
          const diskPath = path.join(OUT_DIR, src);
          assert.ok(fs.existsSync(diskPath), `${locale}${route} references missing image ${src}`);
          assert.ok(fs.statSync(diskPath).size > 0, `${locale}${route} references 0-byte image ${src}`);
        }
      }
    }
  });

  it("enforces zero ai-concept media on restricted routes (/mudras and /kuchipudi)", () => {
    for (const locale of ["en", "te"] as const) {
      for (const route of ["/mudras", "/kuchipudi"]) {
        const html = readRouteHtml(locale, route);
        assert.ok(
          !html.includes('data-origin="ai-concept"'),
          `Restricted route /${locale}${route} must not contain ai-concept media`,
        );
      }
    }
  });

  it("labels concept images on home routes and exposes all required signature moments", () => {
    for (const locale of ["en", "te"] as const) {
      const home = readRouteHtml(locale, "");
      assert.ok(home.includes("data-concept-label"), `/${locale}/ must visibly label concept images`);
      assert.ok(home.includes('data-moment="shutter-wipe"'));
      assert.ok(home.includes('data-moment="room-morph"'));
      assert.ok(home.includes('data-tradition="kathakali"'));
      assert.ok(home.includes('id="act-3"'));
      assert.ok(home.includes('data-moment="mudra-constellation"'));
      assert.ok(home.includes('data-moment="tala-strike"'));
      assert.ok(home.includes("data-tala-ring"));

      const navarasa = readRouteHtml(locale, "/navarasa");
      assert.ok(navarasa.includes('data-moment="navarasa-aura"'));
    }
  });

  it("exports bilingual /en/offline/ and /te/offline/ pages and a build-hashed network-first sw.js", () => {
    const enOffline = readRouteHtml("en", "/offline");
    assert.ok(enOffline.includes('lang="en"'), "/en/offline/ must set lang=en");
    assert.ok(enOffline.includes("You are offline"), "/en/offline/ must render English offline copy");

    const teOffline = readRouteHtml("te", "/offline");
    assert.ok(teOffline.includes('lang="te"'), "/te/offline/ must set lang=te");
    assert.ok(teOffline.includes("మీరు ఆఫ్‌లైన్‌లో ఉన్నారు"), "/te/offline/ must render Telugu offline copy");

    const swPath = path.join(OUT_DIR, "sw.js");
    assert.ok(fs.existsSync(swPath), "Missing out/sw.js");
    const sw = fs.readFileSync(swPath, "utf8");
    assert.match(sw, /const CACHE_NAME = "tls-[0-9a-f]{12}";/, "out/sw.js must use a build-hashed CACHE_NAME");
    assert.ok(!sw.includes("__BUILD_HASH__"), "out/sw.js must not leave __BUILD_HASH__ unstamped");
    assert.ok(!sw.includes("<style"), "out/sw.js must not contain inline <style>");
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(sw), "out/sw.js must not contain raw hex colours");
    assert.ok(
      sw.includes('"/en/offline/"') && sw.includes('"/te/offline/"'),
      "out/sw.js must precache bilingual offline pages",
    );
  });
});
