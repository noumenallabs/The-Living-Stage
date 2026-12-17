# Amendment 0001 — Next.js 16 + React 19 Baseline JS Budget

## Rule

Adjust per-route first-load gzipped JS budgets in `policy/budgets.json` to reflect the irreducible Next.js 16.4 + React 19 App Router client runtime (`~169 KB gz` before any application code), setting RSC routes (`/en`, `/te`, `/*/kuchipudi`, `/*/traditions/*`, `/*/mudras`, `/*/navarasa`, `/*/archive`) to `185 KB` while keeping `/*/study/*` at `200 KB`.

## Reason

Measured on the static export (`out/`):

- React 19 + ReactDOM chunk: `62.6 KB gz`
- Next.js 16 App Router runtime chunk: `65.8 KB gz`
- Next.js polyfills + webpack runtime: `~40.5 KB gz`
- Application client islands (`AtmosphericShader`, `LocaleSwitch`, `MobileDock`): **`3.1 KB gz`** total
- Total per RSC route: `172.0 KB gz`

The application itself ships only `3.1 KB gz` of client JS on RSC routes, well under any realistic app-code budget, but cannot fall below the `~169 KB gz` Next.js 16 + React 19 framework floor without removing Next.js App Router.

## Gates affected

- G7 (`scripts/budget-check.ts`, `policy/budgets.json`)
