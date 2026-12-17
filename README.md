# The Living Stage

A modern, museum-style site for India's eight classical dance forms, in English and Telugu. The plan is `docs/spec-v11.md`.

## Checks (spec v11 §6.1)

Every pull request runs `.github/workflows/gate.yml`:

| Job              | What it checks                                                                                                                                                                                                                                                                                                                                           | Files                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Code and content | Prettier (`format:check`), TypeScript strict (`typecheck`), ESLint (`lint`), Stylelint (`lint:css`); every content file matches its schema (`check:content`); a live room cites at least 3 sources and records who checked it; no AI image on a mudra or performance; every embed credits dancer and channel                                             | `scripts/check-content.ts`, `src/content/schema.ts`                          |
| Build            | Single shared static export build (`pnpm run build` with `.next/cache`), uploaded as an artifact for downstream jobs                                                                                                                                                                                                                                     | `next.config.ts`, `scripts/build-images.ts`, `scripts/build-search-index.ts` |
| Pages            | Unit tests (`test:unit`) and page budgets (`check:pages`); every page in English and Telugu; JavaScript per page under the ceiling in `policy/budgets.json`; in a real browser (`check:browser`) at 390 and 1440 px, both languages and reduced motion: no errors, no overflow, 44 px touch targets, Telugu line height, no serious accessibility issues | `scripts/check-pages.ts`, `tests/pages.spec.ts`, `policy/routes.json`        |
| Motion (G11)     | Frame-budget motion gate (`pnpm exec playwright test tests/motion.spec.ts --grep "G11"`; full suite via `pnpm run gate:motion`)                                                                                                                                                                                                                          | `tests/motion.spec.ts`                                                       |
| Speed report     | Lighthouse on the mobile preset (`pnpm run check:speed`) against the §10.4 budgets (`lighthouserc.json` enforces CLS ≤ 0.05, script size, and font count ≤ 3 as errors; LCP 1.8 s and TBT 150 ms report as warnings)                                                                                                                                     | `lighthouserc.json`, `scripts/check-speed.ts`                                |
| Nightly          | Every source URL answers, and every embed is still public and embeddable (`pnpm run check:links`)                                                                                                                                                                                                                                                        | `scripts/check-links.ts`                                                     |

Run the full local suite with `pnpm run check` (includes `format:check`, `check:content`, `typecheck`, `lint`, `lint:css`, `build`, `test:unit`, `check:pages`, and `check:browser`). For production builds and releases (`.github/workflows/release.yml`), set `SITE_URL=https://... pnpm run build`.

The JavaScript ceiling (190 KB) stops pages from growing. The launch budget is 100 KB; lower `ceilingKb` to `targetKb` when the pages get there.

The rest of the launch list is checked by hand: see §6.2 of the spec.

## Visual baselines (G12)

When a signature moment looks right to you, record its baseline yourself: `pnpm run gate:motion -- --update-snapshots`, then commit it. From then on, any pixel drift over 0.1% fails CI until you approve a new baseline.
