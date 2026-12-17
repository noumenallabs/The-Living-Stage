// Gates G11 (frame budget) and G12 (visual baseline) — Spec v9 §7A.3–7A.4.
// The app marks each moment's root with data-moment="<id>" and sets data-moment-done="<id>" on <html> when it ends.
import { test, expect, type Page } from "@playwright/test";
import moments from "../policy/moments.json" with { type: "json" };

type M = { id: string; route: string; trigger: string; ms: number };
type MomentWindow = Window & {
  __m: { frames: number[]; long: { start: number; ms: number }[]; cls: number; done?: boolean };
  __seekMoment?: (id: string, fraction: number) => void;
};
const locale = () => (test.info().project.metadata.locale as string) ?? "en";

async function fire(page: Page, trigger: string) {
  const [kind, arg] = [trigger.split(":")[0], trigger.slice(trigger.indexOf(":") + 1)];
  if (kind === "hover") await page.hover(arg);
  else if (kind === "click" || kind === "nav") await page.click(arg);
  else if (kind === "key") await page.keyboard.press(arg);
  else if (kind === "scroll") await page.locator(arg).scrollIntoViewIfNeeded();
}

async function arm(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as MomentWindow;
    w.__m = { frames: [], long: [], cls: 0 };
    new PerformanceObserver((l) =>
      l.getEntries().forEach((e) => w.__m.long.push({ start: e.startTime, ms: e.duration })),
    ).observe({ type: "longtask", buffered: true });
    new PerformanceObserver((l) =>
      l.getEntries().forEach((e) => {
        const s = e as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!s.hadRecentInput) w.__m.cls += s.value;
      }),
    ).observe({ type: "layout-shift", buffered: true });
    // A "nav:" moment (a cross-document View Transition) plays on the page it navigates to, so that page samples
    // its own frames, for the moment's duration + 20% tail counted from hydration (amendment 0004).
    const navMs = Number(sessionStorage.getItem("__navMomentMs") ?? 0);
    if (navMs > 0) {
      sessionStorage.removeItem("__navMomentMs");
      let end = Infinity;
      const tick = (t: number) => {
        w.__m.frames.push(t);
        if (end === Infinity && document.documentElement.dataset.hydrated) end = performance.now() + navMs * 1.2;
        if (t < end) requestAnimationFrame(tick);
        else w.__m.done = true;
      };
      requestAnimationFrame(tick);
    }
  });
}

for (const m of moments as M[]) {
  test.describe(`moment ${m.id}`, () => {
    test("G11 frame budget under 4× CPU throttle", async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "CDP throttling is chromium-only");
      test.skip(test.info().project.use.reducedMotion === "reduce", "no motion to measure");
      await arm(page);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await page.goto(`/${locale()}${m.route}`, { waitUntil: m.trigger === "load" ? "commit" : "networkidle" });
      await page.evaluate(() => {
        const w = window as unknown as MomentWindow;
        w.__m.long = [];
        w.__m.cls = 0;
        w.__m.frames = [];
      });
      if (m.trigger.startsWith("nav:")) {
        const from = page.url();
        await page.evaluate((ms) => sessionStorage.setItem("__navMomentMs", String(ms)), m.ms);
        await fire(page, m.trigger);
        await page.waitForURL((u) => u.toString() !== from);
        await page.waitForFunction(() => (window as unknown as MomentWindow).__m.done === true);
      }
      // record rAF timestamps for the moment's duration + 20% tail; a load moment counts from hydration (amendment 0004)
      const fromHydration = m.trigger === "load" || m.trigger.startsWith("nav:");
      const sampler = m.trigger.startsWith("nav:")
        ? Promise.resolve()
        : page.evaluate(
            ([ms, waitHydration]) =>
              new Promise<void>((res) => {
                const w = window as unknown as MomentWindow;
                let end = waitHydration ? Infinity : performance.now() + ms * 1.2;
                const tick = (t: number) => {
                  w.__m.frames.push(t);
                  if (end === Infinity && document.documentElement.dataset.hydrated) end = performance.now() + ms * 1.2;
                  if (t < end) requestAnimationFrame(tick);
                  else res();
                };
                requestAnimationFrame(tick);
              }),
            [m.ms, m.trigger === "load"] as const,
          );
      if (m.trigger !== "load" && !m.trigger.startsWith("nav:")) await fire(page, m.trigger);
      await sampler;
      const raw = await page.evaluate(() => (window as unknown as MomentWindow).__m);
      // Amendment 0004: for a moment that plays while a page loads, the framework's hydration task is not the moment's.
      // Count frames and long tasks from the hydration mark; the moment's own animation must be compositor-only.
      const hydratedAt = fromHydration
        ? Number(await page.evaluate(() => document.documentElement.dataset.hydrated ?? NaN))
        : -Infinity;
      expect(Number.isNaN(hydratedAt), `${m.id}: page set data-hydrated`).toBe(false);
      const r = {
        ...raw,
        frames: raw.frames.filter((t) => t >= hydratedAt),
        long: raw.long.filter((e) => e.start >= hydratedAt).map((e) => e.ms),
      };
      const gaps = r.frames.slice(1).map((t, i) => t - r.frames.at(i)!);
      const vsync =
        gaps
          .slice()
          .sort((a, b) => a - b)
          .at(Math.floor(gaps.length * 0.1)) ?? 16.7; // fastest-decile frame ≈ refresh interval
      const expected = (r.frames.at(-1)! - r.frames.at(0)!) / vsync;
      const dropped = Math.max(0, expected - gaps.length) / Math.max(1, expected);
      expect(dropped, `${m.id}: dropped-frame ratio`).toBeLessThanOrEqual(0.05);
      expect(Math.max(0, ...r.long), `${m.id}: longest task ms`).toBeLessThanOrEqual(50);
      expect(r.cls, `${m.id}: layout shift`).toBe(0);
    });

    test("G12 visual baseline at 0 / 50 / 100%", async ({ page }) => {
      test.skip(test.info().project.use.reducedMotion === "reduce");
      await page.goto(`/${locale()}${m.route}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      if (m.trigger !== "load") await fire(page, m.trigger);
      for (const pct of [0, 50, 100]) {
        // freeze every CSS / WAAPI animation at the same fraction; canvas moments expose window.__seekMoment
        await page.evaluate(
          ({ pct, id }) => {
            const w = window as unknown as MomentWindow;
            if (typeof w.__seekMoment === "function") w.__seekMoment(id, pct / 100);
            for (const a of document.getAnimations()) {
              const t = a.effect?.getComputedTiming();
              a.pause();
              if (t && typeof t.endTime === "number" && Number.isFinite(t.endTime)) {
                a.currentTime = (t.endTime * pct) / 100;
              }
            }
          },
          { pct, id: m.id },
        );
        await expect(page).toHaveScreenshot(`${m.id}-${pct}.png`, {
          maxDiffPixelRatio: 0.001,
          animations: "allow",
          fullPage: false,
        });
      }
    });
  });
}
