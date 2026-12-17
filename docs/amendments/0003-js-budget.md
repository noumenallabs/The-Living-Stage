# 0003: First-load JavaScript budget

Status: **accepted** by the owner on 15 Dec 2026.

## Rule

Spec v11 §4.3 and the §10.4 table said first-load JavaScript is at most 100 KB per page, compressed.

Now: first-load JavaScript per page, compressed, is at most the Next.js framework baseline plus 20 KB of the museum's own code. An embed's player, after the visitor presses play, doesn't count.

Every other §10.4 budget is unchanged:

- LCP 1.8 s or less
- INP 150 ms or less
- CLS 0.05 or less
- TBT 150 ms or less
- the first screen 400 KB or less
- three font files at most

## Reason

§4.1 and §10.2 require Next.js. An empty one-page Next.js 16.5.1 app-router site, built with the same static-export settings (`output: "export"`, `trailingSlash: true`, React 19.3.1), ships 172.5 KB of gzip JavaScript in 6 scripts before any museum code. So the 100 KB target can't be met on the required framework. The museum's own code added about 17 KB on top.

The owner chose to keep Next.js and cap the museum's own share, which is the part this project controls. The other choices were moving to Astro (no JavaScript by default) or keeping 100 KB as a warning only.

## How it is measured

- **Framework baseline:** build a new app with only `app/layout.js` (an `<html><body>` shell) and `app/page.js` (one heading and one paragraph, no client code), with the same `next.config` export settings and the same Next.js and React versions as the site. Sum the Node `zlib.gzipSync` (default level) sizes of the `<script src>` files in `out/index.html`. Record it as `frameworkBaselineKb` and the versions in `policy/budgets.json`. Re-measure on every Next.js or React upgrade.
- **Each page:** `scripts/check-pages.ts` sums the same way for every exported page and fails any page above `frameworkBaselineKb + ownCodeKb`. It reports the largest own-code share.
- **Lighthouse:** `lighthouserc.json`'s `resource-summary:script:size` is set to the same total (197,120 bytes). It stays a warning, like the other Lighthouse budgets, until the section 10 mobile work lands.

## Checks affected

- `scripts/check-pages.ts` and `policy/budgets.json`: new rule as above.
- `lighthouserc.json`: script-size budget.
- `docs/spec-v11.md` §4.3 and §10.4: wording.
