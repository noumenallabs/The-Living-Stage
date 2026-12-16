#!/usr/bin/env python3
"""Spec v11 10.4: cut the three self-hosted font files, as WOFF2, into src/fonts/.

Outputs (exactly three WOFF2 files, plus each font's SIL OFL licence text in src/fonts/licenses/):
  src/fonts/Inter-Latin.woff2              Inter variable (wght 400-600, opsz pinned to 14), Latin + IAST
  src/fonts/CormorantGaramond-400.woff2    Cormorant Garamond Regular (static instance of the variable font), Latin + IAST
  src/fonts/NotoSerifTelugu-Subset.woff2   Noto Serif Telugu, Regular (wght pinned to 400), Telugu in use + Basic Latin

Character sets are collected from the site's own text, so re-running after a content change keeps the files exact:
  - content/**/*.json, src/lib/i18n/strings.ts and src/**/*.{ts,tsx} are scanned.
  - Inter and Cormorant get: Basic Latin, Latin-1, general punctuation and arrows, every character the scan finds in
    U+0100-U+024F, U+1E00-U+1EFF, U+2000-U+2BFF, plus the IAST letters listed in IAST_LETTERS.
  - Telugu gets: Basic Latin, every Telugu character the scan finds in U+0C00-U+0C7F, ZWNJ/ZWJ (U+200C/U+200D),
    the danda marks (U+0964/U+0965), and the Latin-1 and general punctuation the scan finds.

Source fonts are the open-licence files in the google/fonts repository (OFL 1.1). If they are not in the source
directory (default .font-sources/, git-ignored) they are downloaded from raw.githubusercontent.com first.

Re-run (tools only, not project dependencies):
  python3 -m venv /tmp/fontvenv && /tmp/fontvenv/bin/pip install fonttools brotli
  /tmp/fontvenv/bin/python -I scripts/subset-fonts.py
"""
from __future__ import annotations

import glob
import io
import shutil
import sys
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / ".font-sources"
OUT_DIR = ROOT / "src" / "fonts"
LICENCE_DIR = OUT_DIR / "licenses"
REPO = "https://raw.githubusercontent.com/google/fonts/main/ofl"

SOURCES = {
    "inter": ("inter/Inter%5Bopsz,wght%5D.ttf", "inter/OFL.txt"),
    "cormorant": ("cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf", "cormorantgaramond/OFL.txt"),
    "telugu": ("notoseriftelugu/NotoSerifTelugu%5Bwght%5D.ttf", "notoseriftelugu/OFL.txt"),
}
LOCAL_NAMES = {
    "inter": "Inter-VF.ttf",
    "cormorant": "CormorantGaramond-VF.ttf",
    "telugu": "NotoSerifTelugu-VF.ttf",
}

# Letters the IAST transliteration needs, whether or not the scan finds them yet (spec 10.4 check list).
IAST_LETTERS = "āīūṛṣṇṭḍṁḥñĀĪŪṚṢṆṬḌṀḤÑṃṅśḷṝṟ"


def scanned_text() -> str:
    files = glob.glob(str(ROOT / "content" / "**" / "*.json"), recursive=True)
    files.append(str(ROOT / "src" / "lib" / "i18n" / "strings.ts"))
    files += glob.glob(str(ROOT / "src" / "**" / "*.ts"), recursive=True)
    files += glob.glob(str(ROOT / "src" / "**" / "*.tsx"), recursive=True)
    parts = []
    for f in sorted(files):
        with open(f, encoding="utf-8") as fh:
            parts.append(fh.read())
    return "".join(parts)


def in_ranges(cp: int, ranges: list[tuple[int, int]]) -> bool:
    return any(lo <= cp <= hi for lo, hi in ranges)


def latin_set(text: str) -> set[int]:
    chars = set(range(0x20, 0x7F))  # Basic Latin
    chars |= set(range(0xA0, 0x100))  # Latin-1 punctuation and letters
    chars |= {ord(c) for c in IAST_LETTERS}
    for c in text:
        cp = ord(c)
        if in_ranges(cp, [(0x100, 0x24F), (0x1E00, 0x1EFF), (0x2000, 0x2BFF), (0x20A0, 0x20CF)]):
            chars.add(cp)
    return chars


def telugu_set(text: str) -> set[int]:
    chars = set(range(0x20, 0x7F))  # Basic Latin digits and punctuation
    chars |= {0x964, 0x965, 0x200C, 0x200D}  # danda, ZWNJ, ZWJ
    for c in text:
        cp = ord(c)
        if in_ranges(cp, [(0xC00, 0xC7F), (0xA0, 0xFF), (0x2000, 0x206F)]):
            chars.add(cp)
    return chars


def fetch_sources() -> None:
    SRC_DIR.mkdir(exist_ok=True)
    for key, (font_path, licence_path) in SOURCES.items():
        dest = SRC_DIR / LOCAL_NAMES[key]
        if not dest.exists():
            print(f"downloading {dest.name}")
            urllib.request.urlretrieve(f"{REPO}/{font_path}", dest)
        licence = SRC_DIR / f"{key}-OFL.txt"
        if not licence.exists():
            urllib.request.urlretrieve(f"{REPO}/{licence_path}", licence)


def subset_to_woff2(font: TTFont, chars: set[int], out_path: Path, prepare) -> list[int]:
    """Subset first (keeping the variation tables intact), then pin axes, then write WOFF2.

    Pinning before subsetting fails on fontTools 4.69 (the instanced gvar table has no .notdef entry), so the order matters.
    """
    cmap = font.getBestCmap()
    missing = sorted(c for c in chars if c not in cmap and not chr(c).isspace())
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.notdef_outline = True
    options.hinting = False
    options.desubroutinize = True
    sub = subset.Subsetter(options)
    sub.populate(unicodes=sorted(chars))
    sub.subset(font)
    buf = io.BytesIO()
    font.save(buf)
    buf.seek(0)
    pinned = prepare(TTFont(buf))
    pinned.flavor = "woff2"
    pinned.save(out_path)
    return missing


def main() -> int:
    fetch_sources()
    text = scanned_text()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    LICENCE_DIR.mkdir(parents=True, exist_ok=True)

    jobs = [
        ("inter", "Inter-Latin.woff2", latin_set(text), lambda f: instancer.instantiateVariableFont(f, {"opsz": 14, "wght": (400, 600)})),
        ("cormorant", "CormorantGaramond-400.woff2", latin_set(text), lambda f: instancer.instantiateVariableFont(f, {"wght": 400})),
        ("telugu", "NotoSerifTelugu-Subset.woff2", telugu_set(text), lambda f: instancer.instantiateVariableFont(f, {"wght": 400})),
    ]
    for key, out_name, chars, prepare in jobs:
        font = TTFont(SRC_DIR / LOCAL_NAMES[key])
        out_path = OUT_DIR / out_name
        missing = subset_to_woff2(font, chars, out_path, prepare)
        if missing:
            print(f"{out_name}: {len(missing)} requested characters are not in the source font: "
                  + " ".join(f"U+{c:04X}" for c in missing[:20]), file=sys.stderr)
        print(f"wrote {out_path.relative_to(ROOT)} ({out_path.stat().st_size} bytes, {len(chars)} characters)")
        shutil.copyfile(SRC_DIR / f"{key}-OFL.txt", LICENCE_DIR / f"{key}-OFL.txt")
        # The characters each file covers, for tests/unit/font-coverage.test.ts: a content change that brings in a
        # character the subset lacks fails that test until this script is re-run.
        covered = sorted(c for c in chars if c not in missing and c > 0x7E)
        (OUT_DIR / out_name.replace(".woff2", ".chars.txt")).write_text(
            "".join(chr(c) for c in covered) + "\n", encoding="utf-8")

    woff2 = sorted(p.name for p in OUT_DIR.glob("*.woff2"))
    if len(woff2) != 3:
        print(f"expected exactly three WOFF2 files, found {woff2}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
