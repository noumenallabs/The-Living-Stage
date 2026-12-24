---
name: verify
description: Check a change to The Living Stage with its full gate and a look in both languages. Use after changing code, styles or content, and before calling work finished.
---

# Verify The Living Stage

`AGENTS.md` sets the rules, and the full output of this command belongs in the pull request:

```sh
pnpm install --frozen-lockfile
pnpm run check
```

To find a problem faster, run the parts in this order:

```sh
pnpm run format:check && pnpm run check:content && pnpm run typecheck && pnpm run lint && pnpm run lint:css
pnpm run build
pnpm run test:unit && pnpm run check:pages
pnpm run check:browser    # 600+ checks; allow well over 5 minutes
```

If Playwright cannot find its browser, run `npx playwright install chromium`. In a Claude cloud session use the installed one instead: copy the config to a temporary file that sets `launchOptions.executablePath` to `/opt/pw-browsers/chromium`, pass it with `-c`, and delete it afterwards.

The browser tests serve the site on port 4173. If a stopped run leaves that server behind, the next run refuses to start.

Building rewrites `public/search-index.json` and `next-env.d.ts`. Leave those out of the commit unless your change caused the difference.

## By change

- Motion: `pnpm run gate:motion`.
- Sources or embeds: `pnpm run check:links`.
- Anything visible: look at it in English and Telugu, at 390 and 1440 px, with reduced motion on and off.

## Never

Do not loosen a check, skip a test, update screenshot baselines or mark content as reviewed.

## Baseline

On `main`, 24 December 2026: static checks, content check, build, 64 unit tests and the page check passed. Browser checks: 521 passed, 148 were skipped and 3 failed. The failures are the `EmbedFacade` test at desktop width, in all three desktop projects: closing an embedded video does not remove it. It fails again when run alone.
