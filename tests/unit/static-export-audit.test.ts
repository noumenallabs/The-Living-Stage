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
  "/study/fixture-active",
  "/study/fixture-revoked",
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
          `Restricted route /${locale}${route} must not contain ai-concept media`
        );
      }
    }
  });

  it("enforces rights revocation on /study/fixture-revoked while preserving transcripts and sources", () => {
    for (const locale of ["en", "te"] as const) {
      const html = readRouteHtml(locale, "/study/fixture-revoked");
      assert.ok(!html.includes("<video"), `/${locale}/study/fixture-revoked must not render <video>`);
      assert.ok(!html.includes("data-study-media"), `/${locale}/study/fixture-revoked must not render media`);
      assert.ok(html.includes("data-revocation-placard"), `/${locale}/study/fixture-revoked must show placard`);
      assert.ok(html.includes("data-transcript-line"), `/${locale}/study/fixture-revoked must keep transcript`);
      assert.ok(html.includes("data-source-link"), `/${locale}/study/fixture-revoked must keep sources`);
    }
  });

  it("labels concept images on home routes and exposes all required signature moments", () => {
    for (const locale of ["en", "te"] as const) {
      const home = readRouteHtml(locale, "");
      assert.ok(home.includes('data-concept-label'), `/${locale}/ must visibly label concept images`);
      assert.ok(home.includes('data-moment="shutter-wipe"'));
      assert.ok(home.includes('data-tradition="kathakali"'));
      assert.ok(home.includes('id="act-3"'));
      assert.ok(home.includes('data-moment="mudra-constellation"'));
      assert.ok(home.includes('data-moment="tala-strike"'));
      assert.ok(home.includes('data-tala-ring'));

      const activeStudy = readRouteHtml(locale, "/study/fixture-active");
      assert.ok(activeStudy.includes('data-moment="theatre-cue"'));
      assert.ok(activeStudy.includes('data-study-media'));

      const navarasa = readRouteHtml(locale, "/navarasa");
      assert.ok(navarasa.includes('data-moment="navarasa-aura"'));
    }
  });
});
