# The Living Stage

A modern, museum-style site for India's eight classical dance forms, in English and Telugu. The plan is `docs/spec-v11.md`.

## Checks (spec v11 §6.1)
Every pull request runs `.github/workflows/gate.yml`:

| Job | What it checks | Files |
| --- | --- | --- |
| Code and content | TypeScript strict, ESLint, Stylelint; every content file matches its schema; a live room cites at least 3 sources and records who checked it; no AI image on a mudra or performance; every embed credits dancer and channel | `scripts/check-content.ts`, `src/content/schema.ts` |
| Pages | Static build and unit tests; every page in English and Telugu; JavaScript per page under the ceiling in `policy/budgets.json`; in a real browser at 390 and 1440 px, both languages and reduced motion: no errors, no overflow, 44 px touch targets, Telugu line height, no serious accessibility issues | `scripts/check-pages.ts`, `tests/pages.spec.ts`, `policy/routes.json` |
| Speed report | Lighthouse on the mobile preset against the §10.4 budgets (LCP 1.8 s, CLS 0.05, TBT 150 ms, 100 KB JS, 400 KB first screen, 3 fonts). Warns for now; switch `warn` to `error` in `lighthouserc.json` once the section 10 mobile work lands | `lighthouserc.json` |
| Nightly | Every source URL answers, and every embed is still public and embeddable | `scripts/check-links.ts` |

Run them locally with `pnpm run check`.

The JavaScript ceiling (190 KB) stops pages from growing. The launch budget is 100 KB; lower `ceilingKb` to `targetKb` when the pages get there.

The rest of the launch list is checked by hand: see §6.2 of the spec.

## Visual baselines (G12)
When a signature moment looks right to you, record its baseline yourself: `pnpm exec playwright test tests/motion.spec.ts --update-snapshots`, then commit it. From then on, any pixel drift over 0.1% fails CI until you approve a new baseline.
