import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isNavLinkActive } from "../../src/lib/navigation.ts";

describe("Navigation Active-Route Matching", () => {
  for (const locale of ["en", "te"] as const) {
    it(`matches Stage only on /${locale}/`, () => {
      assert.equal(isNavLinkActive(`/${locale}/`, locale, `/${locale}/`), true);
      assert.equal(isNavLinkActive(`/${locale}`, locale, `/${locale}/`), true);
      assert.equal(isNavLinkActive(`/${locale}/atlas/`, locale, `/${locale}/`), false);
      assert.equal(isNavLinkActive(`/${locale}/traditions/kuchipudi/`, locale, `/${locale}/`), false);
    });

    it(`matches Atlas on /${locale}/atlas/, /${locale}/traditions/*, and /${locale}/kuchipudi/`, () => {
      const atlasHref = `/${locale}/atlas/`;
      assert.equal(isNavLinkActive(`/${locale}/atlas/`, locale, atlasHref), true);
      assert.equal(isNavLinkActive(`/${locale}/atlas`, locale, atlasHref), true);
      assert.equal(isNavLinkActive(`/${locale}/traditions/kuchipudi/`, locale, atlasHref), true);
      assert.equal(isNavLinkActive(`/${locale}/traditions/bharatanatyam/`, locale, atlasHref), true);
      assert.equal(isNavLinkActive(`/${locale}/kuchipudi/`, locale, atlasHref), true);
      assert.equal(isNavLinkActive(`/${locale}/kuchipudi`, locale, atlasHref), true);
      assert.equal(isNavLinkActive(`/${locale}/`, locale, atlasHref), false);
      assert.equal(isNavLinkActive(`/${locale}/mudras/`, locale, atlasHref), false);
    });

    it(`matches other top-level rooms accurately for ${locale}`, () => {
      assert.equal(isNavLinkActive(`/${locale}/mudras/`, locale, `/${locale}/mudras/`), true);
      assert.equal(isNavLinkActive(`/${locale}/navarasa/`, locale, `/${locale}/navarasa/`), true);
      assert.equal(isNavLinkActive(`/${locale}/theatre/`, locale, `/${locale}/theatre/`), true);
      assert.equal(isNavLinkActive(`/${locale}/tala/`, locale, `/${locale}/tala/`), true);
      assert.equal(isNavLinkActive(`/${locale}/archive/`, locale, `/${locale}/archive/`), true);
      assert.equal(isNavLinkActive(`/${locale}/making-of/`, locale, `/${locale}/archive/`), false);
    });
  }
});
