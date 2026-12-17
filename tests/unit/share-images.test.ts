// Spec v11 9.3: share images, sitemap and hreflang. The share-image colours must match the tokens in globals.css,
// and the sitemap must list every launch room in policy/routes.json (except the short link /kuchipudi).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SHARE_TOKENS, SHARE_IMAGE_SIZE } from "../../src/lib/share/tokens.ts";
import { roomRoutes } from "../../src/lib/seo/routes.ts";
import { createRoomMetadata, pageUrl, roomAlternates } from "../../src/lib/seo/site.ts";
import { getStrings } from "../../src/lib/i18n/strings.ts";

const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
const token = (name: string) => {
  const m = new RegExp(`--color-${name}:\\s*(#[0-9A-Fa-f]{6})`).exec(css);
  assert.ok(m, `globals.css has no --color-${name} hex token`);
  return m[1]!.toLowerCase();
};

describe("share images match the site tokens (spec v11 9.3)", () => {
  it("uses the stage, paper and gold tokens from globals.css", () => {
    assert.equal(SHARE_TOKENS.stageDeep.toLowerCase(), token("stage-deep"));
    assert.equal(SHARE_TOKENS.paper.toLowerCase(), token("paper"));
    assert.equal(SHARE_TOKENS.gold.toLowerCase(), token("gold"));
    assert.equal(SHARE_TOKENS.goldBright.toLowerCase(), token("gold-bright"));
  });

  it("is 1200 by 630 pixels", () => {
    assert.deepEqual(SHARE_IMAGE_SIZE, { width: 1200, height: 630 });
  });
});

describe("sitemap and hreflang (spec v11 9.3)", () => {
  it("lists every launch room except the short link", () => {
    const routes = JSON.parse(fs.readFileSync(path.join(process.cwd(), "policy/routes.json"), "utf8")) as string[];
    const listed = new Set(roomRoutes());
    for (const r of routes.filter((r) => r !== "/kuchipudi")) {
      assert.ok(listed.has(r), `sitemap misses ${r || "/"}`);
    }
  });

  it("gives every room English, Telugu and x-default alternates", () => {
    for (const route of roomRoutes()) {
      const alt = roomAlternates("en", route);
      const languages = alt.languages as Record<string, string>;
      assert.equal(alt.canonical, pageUrl("en", route));
      assert.equal(languages.en, pageUrl("en", route));
      assert.equal(languages.te, pageUrl("te", route));
      assert.equal(languages["x-default"], pageUrl("en", route));
    }
  });
});

describe("createRoomMetadata helper", () => {
  it("builds localized title, alternates, and share card metadata for a named room", async () => {
    const generateMetadata = createRoomMetadata({
      route: "/tala",
      title: (s) => s.navTala,
      socialAlt: (s) => s.navTala,
    });
    const enStrings = getStrings("en");
    const teStrings = getStrings("te");

    const enMeta = await generateMetadata({ params: Promise.resolve({ locale: "en" }) });
    assert.equal(enMeta.title, `${enStrings.navTala} · ${enStrings.siteTitle}`);
    assert.equal(enMeta.alternates?.canonical, pageUrl("en", "/tala"));
    const enOgImages = enMeta.openGraph?.images as Array<{ url: string; width: number; height: number; alt: string }>;
    assert.equal(enOgImages[0]?.url, `${pageUrl("en", "/tala")}share.png`);
    assert.equal(enOgImages[0]?.alt, enStrings.navTala);

    const teMeta = await generateMetadata({ params: Promise.resolve({ locale: "te" }) });
    assert.equal(teMeta.title, `${teStrings.navTala} · ${teStrings.siteTitle}`);
    assert.equal(teMeta.alternates?.canonical, pageUrl("te", "/tala"));
  });

  it("omits title for the entrance route and normalizes unknown locales to English", async () => {
    const generateMetadata = createRoomMetadata({
      route: "",
      socialAlt: (s) => s.siteTitle,
    });
    const meta = await generateMetadata({ params: Promise.resolve({ locale: "fr" }) });
    assert.equal("title" in meta, false);
    assert.equal(meta.alternates?.canonical, pageUrl("en", ""));
  });
});
