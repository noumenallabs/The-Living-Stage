// Spec v11 10.4: the three fonts are subsets cut from the site's own text by scripts/subset-fonts.py. When content brings
// in a character the subset lacks, the browser draws that letter from a fallback font, which in Telugu breaks the
// conjuncts mid-word. Each subset records the characters it covers in a .chars.txt file beside it; this test fails
// until the script is re-run.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

function walk(dir: string, ext: RegExp): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p, ext) : ext.test(e.name) ? [p] : [];
  });
}

const text = [...walk(path.join(root, "content"), /\.json$/), ...walk(path.join(root, "src"), /\.tsx?$/)]
  .map((f) => fs.readFileSync(f, "utf8"))
  .join("");

function covered(file: string): Set<string> {
  return new Set([...fs.readFileSync(path.join(root, "src/fonts", file), "utf8").trim()]);
}

function used(re: RegExp): Set<string> {
  return new Set(text.match(re) ?? []);
}

function missing(need: Set<string>, have: Set<string>): string[] {
  return [...need]
    .filter((c) => !have.has(c))
    .map((c) => `${c} U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`);
}

describe("font subsets cover the site's text (spec v11 10.4)", () => {
  it("the Telugu subset has every Telugu character the site uses", () => {
    const gap = missing(used(/[ఀ-౿]/g), covered("NotoSerifTelugu-Subset.chars.txt"));
    assert.deepEqual(gap, [], "re-run scripts/subset-fonts.py");
  });

  it("the Latin subsets have every extended Latin letter the site uses (IAST and the like)", () => {
    const need = used(/[Ā-ɏḀ-ỿ]/g);
    assert.deepEqual(missing(need, covered("Inter-Latin.chars.txt")), [], "re-run scripts/subset-fonts.py");
    assert.deepEqual(missing(need, covered("CormorantGaramond-400.chars.txt")), [], "re-run scripts/subset-fonts.py");
  });

  it("keeps self-hosted font file count within policy/budgets.json", () => {
    const budgets = JSON.parse(fs.readFileSync(path.join(root, "policy/budgets.json"), "utf8")) as {
      speed: { fontFiles: number };
    };
    const woff2Files = fs.readdirSync(path.join(root, "src/fonts")).filter((f) => f.endsWith(".woff2"));
    assert.equal(woff2Files.length, budgets.speed.fontFiles);
  });
});
