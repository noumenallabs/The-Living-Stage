# E1 — Award-Readiness Enhancement Spec

Status: **draft for owner approval** · Date: 2026-11-28 · Applies on top of `SPEC.md` + `CLAUDE.md`.
This document never overrides `SPEC.md`, `CLAUDE.md` or `policy/**`. Where it needs a rule changed, it says so and points to an amendment.

## 0. Goal and bar

The Living Stage should hold up in front of an Awwwards / FWA / CSSDA / Webby jury **and** in front of a Kuchipudi guru. Juries score design, usability, creativity and content. The dance community scores truthfulness. We lose on either if we fake anything.

So the bar for every work package below is:

1. **Gate-green, honestly.** No threshold loosened, no test skipped, no `retries`, no snapshot updated. A failing gate is fixed in the app, or the work stops and the failure is reported.
2. **No new facts.** Work packages restructure and present content that already exists in `content/`. They do not write new claims, new citations, new Telugu or new media metadata.
3. **Exhibition, not database.** Every page needs one clear idea, generous whitespace, a real typographic hierarchy and citations that read like museum marginalia.
4. **Stillness first** (§7A): no new motion in this round except what a WP specifies, and only through `motion.css` / `motion.ts` tokens.

## 1. Baseline (measured 2026-11-28, commit `adba31b`)

| Gate          | Result                          | Root cause                                                                                                                                   |
| ------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| G1–G5 content | ✅ pass                         | — but 70/71 claims are `draft`. The one `published` mudra names placeholder reviewers.                                                       |
| G6 policy     | ✅ pass                         | —                                                                                                                                            |
| Unit tests    | ❌ 4 fail on a clean clone      | `npm run gate` runs `test:unit` **before** `build`. `static-export-audit.test.ts` reads `out/`, which doesn't exist yet.                     |
| Typecheck     | ✅ pass                         | —                                                                                                                                            |
| G7 budget     | ❌ every route fails            | ~179 KB gz against 100–130 KB budgets. Amendment 0001 explains the framework floor. `policy/budgets.json` was never updated. **Owner only.** |
| G9 browser    | ❌ **never ran**: 0 tests found | `tests/*.spec.ts` imported JSON without `with { type: "json" }`, which Node 22 rejects. Once fixed: **95 pass / 33 fail**.                   |

G9 failures once the tests actually run:

| #   | Failure                           | Where                                                       | Cause                                                                                                                                     |
| --- | --------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | broken images                     | home, study routes                                          | `loading="lazy"` images below the fold report `complete === false`                                                                        |
| F2  | touch target < 44 px              | map pins (`IndiaOriginMap`), "Enter Stage" curtain button   | the SVG `<a>` hit area is the circle (r = 4.5–7); the curtain button has no `min-height`                                                  |
| F3  | axe `nested-interactive`          | `IndiaOriginMap` `<svg role="img">` wrapping `<a>` pins     | `role="img"` makes the SVG atomic, so focusable children are illegal                                                                      |
| F4  | axe `color-contrast` 4.08:1       | Act II index region labels (`text-[var(--color-paper)]/45`) | 45 % paper on stage is below 4.5:1                                                                                                        |
| F5  | Telugu letter-spacing / uppercase | `.mono-label`, `figcaption`, nav `A` on `/te`               | `[lang="te"]` matches only the element that carries the attribute. Children of `<div lang="te">` still get the Latin `.mono-label` rules. |
| F6  | Telugu line-height 1.04           | `SPAN` (marquee / display spans) on `/te`                   | display spans use tight Latin leading                                                                                                     |

Other defects (not gated, but jury-visible):

- **No web fonts load.** `globals.css` names Cormorant / Inter / JetBrains Mono / Noto Serif Telugu, but nothing loads them, so the site renders in Georgia/system fonts. SPEC §1 requires `next/font/google`.
- `<html lang="en">` on Telugu pages (WCAG 3.1.1). The locale is set only on an inner `<div>`.
- The dossier is five identical beige boxes. Raw locators are shown with no source name. The map aside stretches to full column height, empty.
- `/mudras` repeats the full source title as a link 16 times. There is no Asamyuta/Samyuta filter (SPEC §5.3).
- Citation locators repeat across unrelated claims: e.g. 5 different claims all cite `Ch. 6, pp. 96–112`. That pattern needs human verification against the books.

## 2. Out of scope for this round (and why)

| Item                                                                  | Why not now                                                                                                                             | Owner action                                                                 |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Replace AI-concept dancer/hand imagery                                | Needs commissioned or licensed media. `CLAUDE.md` forbids AI media of dancers or hands.                                                 | Commission a shoot, or license archival plates. Add `licences.json` entries. |
| Fix the `pataka.jpg` record                                           | `media.json` says `commissioned` with credit `(placeholder)`. Only the owner knows the truth.                                           | Correct `origin`/`credit` or replace the file.                               |
| Verify claims and locators                                            | Needs the physical books and named reviewers.                                                                                           | Use the WP-E audit report. Fill in `content/reviewers.json`.                 |
| New routes (`/atlas`, `/lineage`, `/search`, `/songbook`, `/theatre`) | Each needs a `policy/budgets.json` entry and a `policy/routes.json` entry, which are owner-only. Search also needs a new client island. | Approve budgets/routes; then E2.                                             |
| Redraw the 16 mudra glyphs                                            | A hand gesture must be anatomically and textually correct. That's illustrator + guru work, not generated SVG.                           | Commission line drawings checked against _Abhinaya Darpana_.                 |
| Fix G7                                                                | `policy/budgets.json` is owner-only.                                                                                                    | Apply amendment 0001.                                                        |
| SPEC.md v8 → v9                                                       | `SPEC.md` is owner-only.                                                                                                                | See amendment 0002.                                                          |

## 3. Work packages

Every WP ends with: `npm run gate:content && npm run gate:policy && npm run typecheck && npm run build && npm run test:unit`, then the G9 browser suite. Run G9 locally with `npx playwright test tests/gates.spec.ts -c playwright.local.config.ts --trace off`; that file is a git-excluded override that points at the container's Chromium. **No WP may increase the G9 failure count.** WP-A must bring it to zero.

### WP-A — Gate integrity and G9 to green

Spec: §3.1, §3.2, §6.

1. `package.json`: in `gate`, move `npm run test:unit` to **after** `npm run build`, so the order is content → policy → typecheck → build → unit → budget → browser. Change nothing else in scripts.
2. Keep the `with { type: "json" }` import attributes already applied to `tests/gates.spec.ts` and `tests/motion.spec.ts`. They fix a crash, not an assertion.
3. **F1:** images that the gate inspects must be decoded when the page settles. In `EightWorldsSection`, `MudraConstellationSection`, home `page.tsx` and `StudyPlayer`, use `loading="eager"` with `decoding="async"`, and keep explicit `width`/`height` from `media.json` (no CLS). Do not delete images to pass.
4. **F2:** give each map pin `<a>` a transparent hit circle (`r` large enough that its rendered size is ≥ 44 × 44 CSS px at the compact and full map sizes) drawn _before_ the visible pin, with `fill="transparent"` and `pointer-events="all"`. Give the curtain "Enter Stage" button `min-height: 44px; min-width: 44px` through its CSS class.
5. **F3:** in `IndiaOriginMap`, remove `role="img"` from the `<svg>`. Give it `role="group"` and an `aria-label` from i18n strings. Keep a `<title>`. Pins stay links with their existing `aria-label`.
6. **F4:** raise the Act II region label to a token colour that reaches ≥ 4.5:1 on `--color-stage` (e.g. `--color-paper` at ≥ 0.62 opacity, or `--color-gold`, which is 7.44:1 on stage). Verify with axe, not by eye.
7. **F5/F6:** in `globals.css`, switch the Telugu protection selectors to `:lang(te)` so they inherit. Add explicit overrides for every Latin typographic utility that sets tracking, case or tight leading: `.mono-label:lang(te)`, `figcaption:lang(te)`, nav link classes, marquee spans. Each override sets `letter-spacing: 0; text-transform: none; line-height: 1.85` (display H1/`.hero-title`: `1.38`). Do not lower the test thresholds.

Accept when: the G9 suite reports **0 failed**, and the content, policy, typecheck, build and unit gates all pass. G7 stays red, but only for the budget numbers (owner action).

### WP-B — Typography and document language

Spec: §1 (typography row), §3.2.

1. Load the four families with `next/font/google` in `src/app/layout.tsx`: Cormorant Garamond (400, 500, 600, plus italic 400), Inter (variable), JetBrains Mono (400, 500), Noto Serif Telugu (400, 500, 600, `subsets: ["telugu"]`). Use `display: "swap"`. Expose each as a CSS variable (`--font-cormorant`, `--font-inter`, `--font-jetbrains`, `--font-noto-telugu`) on `<html>`.
2. In `globals.css` `@theme`, point `--font-serif/sans/mono/telugu` at those variables first, keeping the existing fallbacks after them.
3. Document language: `<html lang>` must equal the route locale. Preferred: make `src/app/[locale]/layout.tsx` the root layout (it renders `<html lang={locale}>` and `<body>`), delete `src/app/layout.tsx`, and keep `globals.css` imported from the new root. The static export must still emit `out/404.html` and `out/en/**` / `out/te/**`. If Next 16 can't export a 404 without a top-level root layout, **stop and report**. Don't hack it with an inline script.
4. `next/font` adds no dependency. `next` is already allowed.

Accept when: the computed `font-family` of `h1` on `/en` starts with the Cormorant variable; Telugu body text resolves to Noto Serif Telugu; `document.documentElement.lang === "te"` on `/te/**`; all gates from WP-A stay green.

### WP-C — Citation primitives and the dossier as an exhibition page

Spec: §2 (`components/ui/`), §3, §4, §6 "Dossier Integrity".

New server components (no `'use client'`) in `src/components/ui/`:

- `ConfidenceBadge.tsx` — renders `documented` / `traditional-account` / `disputed` as a small hairline badge. Labels come from i18n strings (`en` + `te`; if a `te` label doesn't exist yet, add the key with an empty `te` string and list it in the hand-off notes). Colour: indigo for documented, gold-on-stage or vermilion-on-paper for traditional account, a vermilion outline for disputed. Every colour pair must be ≥ 4.5:1.
- `CitationMarks.tsx` — given a claim, renders superscript numbered marks (`¹ ²`) that link to `#src-<sourceId>` anchors, each with an accessible name such as "Source 1: Vatsyayan, Indian Classical Dance, Ch. 3, pp. 37–58".
- `SourceList.tsx` — an ordered list of sources with an `id="src-<id>"` anchor on each item: author, _title_, publisher, year, tier badge. The locators used on this page are listed under each source. Keep `data-source-link` on each link (the gate queries it). External links get `rel="noreferrer"` and a visually hidden "opens in new tab" label from i18n.

Dossier redesign (`TraditionDossier.tsx`, < 400 lines; split it into `DossierHeader`, `DossierSection` and `DossierNav` if needed):

- **Header band:** region eyebrow, the tradition name as a large display serif (`clamp(3rem, 9vw, 7.5rem)`), the other-locale name beneath it as a quiet secondary line (`name.te` on `/en`, `name.en` on `/te`, with the correct `lang`). Show the draft status as a badge, not run-on text.
- **Body:** a two-column grid at ≥ 960 px. Left (≈ 8/12): sections as numbered chapters (`I. Overview`, `II. Canonical treatises`…) with a hairline rule, a mono-label section title and claims as flowing prose paragraphs (no boxes), each followed by its `CitationMarks`. A `ConfidenceBadge` appears only on claims that are _not_ `documented`, so the exceptions stand out (amended during review: a badge on every claim was noise). Right (≈ 4/12): a sticky (`position: sticky; top: calc(var(--top-h) + 24px)`) aside with the origin map sized to its content (no full-height stretch), plus an in-page chapter index (anchor links, ≥ 44 px targets).
- **Origin list beside the map.** Since WP-A, map pins are a labelled picture (`role="img"`), not links: 44 px targets for pins 24 viewBox units apart would overlap and send taps to the wrong tradition. Under the map, render the eight traditions as an `<ol>` of links (tradition name plus region, ≥ 44 px rows). The current tradition is marked with `aria-current="page"` and its pin colour. This list is the accessible, touch-safe way to move between origins.
- **Footer of the article:** `SourceList`, then prev/next tradition navigation (in alphabetical order of the eight ids, wrapping around), showing each tradition's name and region.
- The page must render **no** raw locator strings without their source name.
- The mobile layout is a single column. The map comes after the header, at the compact size.

Accept when: every tradition route renders its sections with ≥ 1 source link and zero `[object Object]`; all gates stay green; the component files are < 400 lines; no prose literals > 60 chars in TSX; the 390 px and 1440 px screenshots are attached to the hand-off.

### WP-D — Mudra studio

Spec: §5.3.

- Group mudras under two headed sections, **Asamyuta** and **Samyuta**, each with a count.
- Add a no-JS filter: a `<fieldset>` with a legend and three radio inputs (All / Asamyuta / Samyuta) placed before the grid. CSS `:has()` on the studio root hides the non-matching group. The radios are real `<input type="radio">` elements with ≥ 44 px label targets and a visible focus style. Filter changes don't animate. If `:has()` is unsupported, all mudras show.
- Each card shows: the class label, the verse reference, the glyph (existing paths, unchanged), the name, IAST and the first viniyoga claim, followed by `CitationMarks`. Replace the repeated full-title link with **one** `SourceList` at the bottom of the page.
- Keep `/mudras` free of `ai-concept` media (restricted route).

Accept when: G9 is green on `/mudras` in all six projects; the cards carry no repeated source-title links; switching the radio to Samyuta shows exactly the mudras whose `class` is `samyuta`, verified by a Playwright check written to a scratch file (do not add it to `tests/gates.spec.ts` — that's a gate change).

### WP-E — Citation locator audit (report only)

Spec: §4, CLAUDE.md "Invent a source…".

- Add `scripts/audit-locators.ts` (Node, `node scripts/audit-locators.ts`, no new deps). It reads `content/claims/*.json` and `content/sources.json` and writes `docs/audits/locator-audit.md` with:
  1. every `(sourceId, locator)` pair cited by more than one claim, with the claim ids and their `en` text, so a reviewer can see whether one page range plausibly supports all of them;
  2. claims whose only citations are T4;
  3. sources with no `url` and no `archivedAt`;
  4. claims or mudras that are `reviewed`/`published` but name a reviewer id that doesn't exist in `content/reviewers.json`, or one whose id looks like a placeholder (`*-example`, `*-reviewer`).
- The script **must not modify content**. It is not a gate: don't add it to `npm run gate`.

Accept when: the report exists, is reproducible (running it twice gives an identical file) and the policy gate passes.

## 4. Order and parallelism

WP-A first: it turns the gate into a trustworthy signal. Then WP-B. Then WP-C and WP-D (both touch `globals.css`, so run them in sequence). WP-E is independent and can run alongside any of them.

## 5. Hand-off checklist for each WP

- Spec sections touched.
- Full output of the gate commands listed in §3 (not a summary).
- Screenshots at 390 px and 1440 px for visual WPs (stand-ins for the G14 recordings until a human records them).
- A list of every i18n key added with an empty `te` value (needs a Telugu reviewer).
- Anything the WP could not do without breaking a rule, stated plainly.
