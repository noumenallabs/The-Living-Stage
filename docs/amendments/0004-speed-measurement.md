# 0004: How the speed budgets are measured

Status: **accepted** by the owner on 16 Dec 2026, and applied.

The budgets themselves stay as they are (spec v11 §10.4 and §9.4): LCP 1.8 s, CLS 0.05, first screen 400 KB, three font files, and for signature moments 5% dropped frames and no task over 50 ms. This amendment changes how three of them are measured. The museum can't control any of the three as they are measured today.

## Rule

1. **Lighthouse throttling.** §10.4 is measured on Lighthouse's mobile preset with applied throttling (`"throttlingMethod": "devtools"`), not the default simulated throttling. The device, screen and network settings don't change.
2. **Total Blocking Time.** A page's TBT is at most the TBT of an empty Next.js page, measured the same way, plus 50 ms of the museum's own work. Today that is 161 + 50 = 211 ms. The 150 ms figure applied to the museum's code alone isn't reachable: the framework uses all of it before any museum code runs.
3. **First screen.** "Everything needed for the first screen" counts the bytes of every request that starts before LCP. Lighthouse's `resource-summary:total:size` also counts what loads after the first screen: the router's prefetch of other rooms (about 70 KB per page) and posters further down the page.
4. **Signature moments that play while a page loads.** For the opening curtain and the room morph, G11 counts frames and long tasks from the moment the framework finishes hydrating. The page records that moment as `html[data-hydrated]`. Both animations must stay compositor-only (transform, opacity, clip-path, View Transitions) so the hydration task can't make them stutter.

## Reason

All figures are from 16 Dec 2026, on Next.js 16.5.1 and React 19.3.1. The empty page is a new app router app with only `app/layout.js` and `app/page.js`, using the same static-export settings as the site.

| Measure                  | Empty Next.js page      | Museum pages        |
| ------------------------ | ----------------------- | ------------------- |
| TBT, simulated           | 132–152 ms              | 141–304 ms          |
| TBT, devtools            | 149–163 ms (median 161) | medians 153–201 ms  |
| Longest task during load | 187–213 ms (hydration)  | 165–430 ms          |
| LCP, simulated           | 763–1513 ms             | 3.1–3.9 s           |
| LCP, devtools            | about 650 ms            | medians 1.68–1.84 s |

- **Simulated LCP is an artifact of the setup.** Unthrottled, the LCP on /en/ and on the room pages is the first paint itself: about 100 ms, the same frame as FCP. Lighthouse's simulated mode rebuilds the page load from a trace taken on a local server, where every script has started before that paint. So it charges the whole framework's download and run time to LCP, and reports 3.1–3.4 s. On the same pages, applied throttling measures 1.65–1.8 s.
- **TBT and long tasks start with the framework.** The empty page already blocks the main thread for 149–163 ms in a single hydration task of about 200 ms. The museum adds about 0–40 ms at the median. The "no task over 50 ms" bar can't hold while that task runs; it can hold after it, which is where the museum's own moments begin.
- **Lighthouse's total size isn't the first screen.** It ranges from 361 to 425 KB because it includes about 70 KB of router prefetches, none of which start before LCP. The bytes that start before LCP are 267–280 KB on every page measured.

The other choice would be to keep the current measurements as warnings only. That would leave three §10.4 budgets with no hard check.

## Fixes made before this proposal

These are committed on their own and don't depend on this amendment:

- **Telugu font:** `font-display: optional`, so it never swaps in late. Under throttling it arrived about 300 ms after first paint, and swapping out the system Telugu font rewrapped the hero: CLS 0.16 on /te/ and 0.051 on /te/traditions/kuchipudi/. Both are now 0.
- **Smaller font files:** Inter is cut to weights 400–600 (59 to 42 KB) and Noto Serif Telugu to Regular (58 to 32 KB). Those are the only weights the site uses.
- **Theatre posters:** the first poster loads eagerly at high priority, and phones get YouTube's 16:9 `mqdefault` poster (a third of the bytes). Later posters are fetched only when their frame is within half a screen. Theatre LCP went from 3.6 s to about 1.80 s, which is right at the budget.

## How it is measured

- **Framework TBT:** build the empty app as amendment 0003 describes. Run Lighthouse 3 times with the settings in `lighthouserc.json` and record the median TBT as `frameworkTbtMs` in `policy/budgets.json`. Re-measure on every Next.js or React upgrade, together with `frameworkBaselineKb`.
- **Per page:** `lhci collect` (3 runs, devtools throttling), then `scripts/check-speed.ts` reads `.lighthouseci/lhr-*.json` and checks each page's median: LCP ≤ 1800 ms, CLS ≤ 0.05, TBT ≤ `frameworkTbtMs` + `ownTbtMs`, first-screen bytes ≤ 400 KB, and at most 3 font files. It exits 1 on any failure.
- **G11:** an effect in an island on every page (MobileDock) sets `document.documentElement.dataset.hydrated`. For `load` and `nav:` moments, `tests/motion.spec.ts` starts the moment's sampling window at that mark and drops frames and long tasks that began before it. Every other moment is measured as today.

## Checks affected

- `lighthouserc.json`: `throttlingMethod` becomes `devtools`. CLS, script size and font count become `error`. Total size is removed, replaced by the first-screen check.
- `policy/budgets.json`: a `speed` block with `lcpMs` 1800, `cls` 0.05, `frameworkTbtMs` 161, `ownTbtMs` 50, `firstScreenKb` 400 and `fontFiles` 3.
- `package.json`: `check:speed` becomes `lhci autorun && node scripts/check-speed.ts`.
- `scripts/check-speed.ts`: new.
- `tests/motion.spec.ts` and `src/components/islands/MobileDock.tsx`: the hydration mark, as above.
- `docs/spec-v11.md` §9.4 and §10.4: wording.

## Known edge

With every rule above applied to the final build (8 pages, 3 runs each), everything passes except LCP on two pages: /en/theatre/ at 1842 ms and /te/traditions/kuchipudi/ at 1804 ms. Earlier runs had them at 1.79–1.82 s and 1.77–1.84 s, so both sit on the 1.8 s line and will pass or fail from run to run. On /te/traditions/kuchipudi/ the LCP element is the draft notice, drawn as soon as its font is ready. Its LCP element is the first video poster, served from YouTube's image host over a fresh connection. Adding a preconnect hint, or not preloading the heading font, made no measurable difference; the second also caused a layout shift on /en/. Once this check is blocking it may fail on these two pages, until the theatre poster is served from the museum's own origin and the font bytes come down further. That needs a licence entry for each poster, so it is the owner's call.
