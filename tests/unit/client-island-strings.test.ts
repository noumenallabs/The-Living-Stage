import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getStrings, pickStrings } from "../../src/lib/i18n/strings.ts";

const SRC_DIR = path.join(process.cwd(), "src");
const OUT_DIR = path.join(process.cwd(), "out");

function walkTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTsFiles(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      results.push(full);
    }
  }
  return results;
}

describe("Client Island String Slicing", () => {
  it("pickStrings returns only the requested keys with exact values", () => {
    const en = getStrings("en");
    const te = getStrings("te");

    const enSlice = pickStrings(en, ["embedWatchFor", "siteTitle"] as const);
    assert.deepEqual(Object.keys(enSlice).sort(), ["embedWatchFor", "siteTitle"]);
    assert.equal(enSlice.embedWatchFor, en.embedWatchFor);
    assert.equal(enSlice.siteTitle, en.siteTitle);

    const teSlice = pickStrings(te, ["navarasaTitle", "openTradition"] as const);
    assert.deepEqual(Object.keys(teSlice).sort(), ["navarasaTitle", "openTradition"]);
    assert.equal(teSlice.navarasaTitle, te.navarasaTitle);
    assert.equal(teSlice.openTradition, te.openTradition);
  });

  it('prevents any "use client" module from importing or accepting the full UiStrings type', () => {
    const files = walkTsFiles(SRC_DIR);
    const clientFiles = files.filter((file) => {
      const content = fs.readFileSync(file, "utf8").trimStart();
      return content.startsWith('"use client"') || content.startsWith("'use client'");
    });

    assert.ok(clientFiles.length > 0, "Expected at least one client island in src/");

    for (const file of clientFiles) {
      const rel = path.relative(process.cwd(), file);
      const source = fs.readFileSync(file, "utf8");
      assert.ok(
        !/\bUiStrings\b/.test(source),
        `Client component ${rel} must not reference or accept the full UiStrings type`,
      );
    }
  });

  it("omits unused room strings from /te/theatre/index.html RSC flight payloads", () => {
    const teTheatrePath = path.join(OUT_DIR, "te", "theatre", "index.html");
    assert.ok(fs.existsSync(teTheatrePath), "Missing exported out/te/theatre/index.html");

    const html = fs.readFileSync(teTheatrePath, "utf8");
    const te = getStrings("te");

    // EmbedFacade's heading must still be present
    assert.ok(
      html.includes(te.embedWatchFor),
      "Expected embedWatchFor heading to appear in /te/theatre/index.html",
    );

    // Unused strings from other rooms (archive correction form, tala room, navarasa) must not leak into RSC payloads
    const forbiddenKeys = [
      "correctionSubmit",
      "correctionIntro",
      "talaRoomCta",
      "talaRoomIntro",
      "navarasaHint",
      "atlasSubtitle",
    ] as const;

    for (const key of forbiddenKeys) {
      assert.ok(
        !html.includes(`"${key}"`),
        `Unused string key "${key}" leaked into /te/theatre/index.html RSC payload`,
      );
      assert.ok(
        !html.includes(te[key]),
        `Unused Telugu string value for "${key}" leaked into /te/theatre/index.html`,
      );
    }
  });
});
