# The Living Stage — rules for agents

`SPEC.md` (v9) is law. These rules are not suggestions: CI enforces every one, and a PR that breaks one is rejected. Read SPEC.md §0, §2, §3, §6 and §8 before your first change.

## Before every PR

Run `pnpm run check` and paste the **full output** in the PR description. A PR that says "tests pass" without that output gets closed. Do not open a PR with a red gate.

## You MUST NOT

- Set any content `status` to `reviewed` or `published`, or fill in `reviewedBy`, `reviewedOn`, `teReviewedBy`, or an annotation's `reviewedBy`. Humans review; you draft. New content is always `"status": "draft"`.
- Edit `content/reviewers.json`, `content/licences.json`, `policy/**`, `SPEC.md`, `CLAUDE.md`, `AGENTS.md` or `.github/**`.
- Cite Wikipedia (any language), Medium, Scribd, Quora, blogs, or AI output. See `policy/banned-domains.json`.
- Invent a source, page number, verse number, timestamp, name, date or lineage link. If you can't find a real locator, leave the claim as a `draft` with a `TODO(source)` note in the PR. Do not guess.
- Add AI-generated media for hands, mudras, costume, a dancer or a performance. `ai-concept` is for atmosphere only, and only on unrestricted routes.
- Add an npm dependency (`policy/deps-allowlist.json`), a new `'use client'` file (`policy/client-islands.json`), `!important`, inline styles, raw hex colours, `any`, `@ts-ignore`, base64 media, `wheel` listeners, or version-prefixed class names.
- Type factual prose into `.tsx`. Facts live in `content/claims/*.json` and are rendered from there.
- Write a raw duration, delay, `cubic-bezier`, WAAPI `easing` string or `transition: all`, or animate `width`/`height`/`top`/`left`/`margin`/`padding`/`inset`. Timing comes only from `src/styles/motion.css` (CSS) and `src/styles/motion.ts` (JS).
- Update screenshot baselines (`--update-snapshots`), edit `policy/moments.json`, or change motion tokens. Those are the owner's calls.
- Port code from the v8 HTML prototype. It is a visual reference only.
- Weaken a gate, loosen a threshold, skip a test, add `retries`, or add `test.skip` / `.only` to get a PR green. If a rule blocks correct work, stop and propose an amendment (`docs/amendments/0000-template.md`) instead.

## You MUST

- Build motion to the bar in SPEC.md §7A: stillness first, one moving idea per viewport, tala-based stagger (`talaDelay`), entrances travelling ≤ 24 px with no overshoot, and exits at 2/3 of the entrance duration.
- Mark each signature moment's root with `data-moment="<id>"`. For canvas or WebGL moments, expose `window.__seekMoment(id, fraction)` so G12 can freeze a frame.
- Attach before/after screen recordings at 390 px and 1440 px to any PR that changes visuals (G14).
- Write every factual statement as a claim: one assertion, a `confidence`, and citations with `sourceId` + `locator`, at least one of them from a T1–T3 source.
- Supply both `en` and `te` for every bilingual field. If you can't write correct Telugu, leave `te` empty in a draft and say so. Never machine-translate silently.
- Add a `content/media.json` entry for every file under `public/media/`.
- Keep component files under 400 lines.
- State in the PR which spec sections the change touches.

## Commands

| Command                                                       | Gate                                                                                                                                            |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run format:check`                                       | Prettier formatting check (`pnpm run format` to fix)                                                                                            |
| `pnpm run check:content`                                      | Content schema, sources, review, media, coverage                                                                                                |
| `pnpm run typecheck && pnpm run lint && pnpm run lint:css`    | TypeScript strict, ESLint, and Stylelint checks                                                                                                 |
| `SITE_URL=https://... pnpm run build && pnpm run check:pages` | Static export build, bundle budgets, and locale parity                                                                                          |
| `pnpm run test:unit`                                          | Unit tests (some read `out/`)                                                                                                                   |
| `pnpm run check:links`                                        | Outbound source links and embeds                                                                                                                |
| `pnpm run check:browser`                                      | Playwright + axe browser checks                                                                                                                 |
| `pnpm run check:speed`                                        | Lighthouse mobile speed report                                                                                                                  |
| `pnpm run gate:motion`                                        | Motion frame-budget (G11) and visual baseline (G12) tests                                                                                       |
| `pnpm run check`                                              | Full local check suite (`format:check`, `check:content`, `typecheck`, `lint`, `lint:css`, `build`, `test:unit`, `check:pages`, `check:browser`) |
