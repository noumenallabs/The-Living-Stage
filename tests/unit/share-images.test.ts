// Spec v11 9.3: share images, sitemap and hreflang. The share-image colours must match the tokens in globals.css,
// and the sitemap must list every launch room in policy/routes.json (except the short link /kuchipudi).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SHARE_TOKENS, SHARE_IMAGE_SIZE } from "../../src/lib/share/tokens.ts";
import { roomRoutes } from "../../src/lib/seo/routes.ts";
import { createRoomMetadata, pageUrl, roomAlternates, roomSocial } from "../../src/lib/seo/site.ts";
import { getStrings } from "../../src/lib/i18n/strings.ts";
import { pageTitle } from "../../src/lib/i18n/pageTitle.ts";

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

describe("createRoomMetadata", () => {
  it("omits title for the root route and returns alternates and social metadata for en and te", async () => {
    const generateMetadata = createRoomMetadata({
      route: "",
      socialTitleKey: "siteTitle",
    });

    for (const locale of ["en", "te"] as const) {
      const metadata = await generateMetadata({ params: Promise.resolve({ locale }) });
      const strings = getStrings(locale);

      assert.equal("title" in metadata, false);
      assert.deepEqual(metadata.alternates, roomAlternates(locale, ""));
      assert.deepEqual(
        { openGraph: metadata.openGraph, twitter: metadata.twitter },
        roomSocial(locale, "", strings.siteTitle),
      );
    }
  });

  it("sets formatted pageTitle, alternates, and social metadata for non-root static rooms across en and te", async () => {
    const rooms = [
      { route: "/archive", titleKey: "archiveTitle", socialTitleKey: "navArchive" },
      { route: "/atlas", titleKey: "atlasTitle", socialTitleKey: "navAtlas" },
      { route: "/making-of", titleKey: "makingOfTitle", socialTitleKey: "makingOfTitle" },
      { route: "/mudras", titleKey: "navMudras", socialTitleKey: "navMudras" },
      { route: "/navarasa", titleKey: "navarasaTitle", socialTitleKey: "navNavarasa" },
      { route: "/tala", titleKey: "navTala", socialTitleKey: "navTala" },
      { route: "/theatre", titleKey: "navStudy", socialTitleKey: "navStudy" },
    ] as const;

    for (const room of rooms) {
      const generateMetadata = createRoomMetadata(room);
      for (const locale of ["en", "te"] as const) {
        const metadata = await generateMetadata({ params: Promise.resolve({ locale }) });
        const strings = getStrings(locale);

        assert.equal(metadata.title, pageTitle(strings[room.titleKey], strings));
        assert.deepEqual(metadata.alternates, roomAlternates(locale, room.route));
        assert.deepEqual(
          { openGraph: metadata.openGraph, twitter: metadata.twitter },
          roomSocial(locale, room.route, strings[room.socialTitleKey]),
        );
      }
    }
  });

  it("normalizes unknown locales to English", async () => {
    const generateMetadata = createRoomMetadata({
      route: "/tala",
      titleKey: "navTala",
      socialTitleKey: "navTala",
    });

    const metadata = await generateMetadata({ params: Promise.resolve({ locale: "fr" }) });
    const strings = getStrings("en");

    assert.equal(metadata.title, pageTitle(strings.navTala, strings));
    assert.deepEqual(metadata.alternates, roomAlternates("en", "/tala"));
  });
});
