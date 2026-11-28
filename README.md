# The Living Stage — enforcement kit (Spec v9)

Drop these files into the repo root before writing any app code. They turn the spec into checks that block merges.

## Install
1. Copy everything except `node_modules/` into the repo root. Merge `package.json` scripts and `devDependencies` (add `tsx`, `zod`, `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`, `serve`).
2. Replace `@OWNER` in `.github/CODEOWNERS` with your GitHub handle.
3. Put your signing-key fingerprint in `policy/publishers.json`, and your public key in the repo secret `PUBLISHER_PUBKEYS`.
4. Replace the placeholder reviewers in `content/reviewers.json` with real people (one subject reviewer for Kuchipudi, one Telugu language reviewer).
5. GitHub → Settings → Branches → protect `main`: require PRs, require code-owner review, require the status checks `G1-G5 content`, `G6 code policy` and `G7-G10 build + browser`, require signed commits and linear history, **Do not allow bypassing**, and turn on "include administrators".
6. Export the spec doc as `SPEC.md` into the repo root.

## What's here
| Path | Gate |
| --- | --- |
| `src/content/schema.ts` | Strict Zod schemas (§4, §5) |
| `scripts/validate-content.ts` | G1–G5 |
| `scripts/publish-guard.ts` | G3 lock: only signed publisher commits may publish or touch locked files |
| `scripts/policy-check.ts` | G6 |
| `scripts/budget-check.ts` | G7 |
| `scripts/link-check.ts` | G8 |
| `tests/gates.spec.ts`, `playwright.config.ts` | G9 |
| `lighthouserc.json` | G10 |
| `src/styles/motion.css`, `src/styles/motion.ts` | Motion tokens (§7A.2); the only place timing may be written |
| `tests/motion.spec.ts`, `policy/moments.json` | G11 frame budget, G12 visual baselines for the 6 signature moments |
| `.github/pull_request_template.md` | G14: forces recordings on visual PRs |
| `.github/workflows/gate.yml` | Runs all of it on every PR and nightly |
| `CLAUDE.md`, `AGENTS.md` | Rules for coding agents |
| `policy/*.json` | Allowlists, budgets, banned domains, routes |
| `content/` | Minimal valid fixtures (one mudra) so the gate runs green on day one |

`content/` is placeholder data: replace it. `tests/gates.spec.ts` expects the app to provide `/study/fixture-revoked` and the `data-*` hooks it queries.

## Visual baselines (G12)
When a signature moment looks right to you, record its baseline yourself: `npx playwright test tests/motion.spec.ts --update-snapshots`, then commit it with your signing key. From then on, any pixel drift over 0.1% fails CI until you approve a new baseline.
