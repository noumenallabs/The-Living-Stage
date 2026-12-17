// Spec v11 §6.1, §10.3 page checks in a real browser. Projects: phone 390 / laptop 1440 × English / Telugu × reduced motion
// (see playwright.config.ts). Routes are the launch rooms in policy/routes.json.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import routes from "../policy/routes.json" with { type: "json" };

const locale = () => (test.info().project.metadata.locale as "en" | "te") ?? "en";
const isMobile = () => (test.info().project.use.viewport?.width ?? 1440) < 960;

async function visit(page: Page, route: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  await page.goto(`/${locale()}${route}`, { waitUntil: "networkidle" });
  return errors;
}

for (const route of routes as string[]) {
  test.describe(`route ${route}`, () => {
    test("zero runtime errors, broken media, overflow, duplicate ids", async ({ page }) => {
      const errors = await visit(page, route);
      // Spec 10.4 lazy-loads every image below the first screen, so bring each one into view and let it settle
      // before checking it. An image that fails to load still fails the check below.
      await page.$$eval("img", async (imgs) => {
        for (const img of imgs) {
          if (img.complete) continue;
          img.scrollIntoView({ block: "center" });
          await new Promise((r) => {
            img.addEventListener("load", r, { once: true });
            img.addEventListener("error", r, { once: true });
            setTimeout(r, 10000); // never loaded: left incomplete, so it is reported as broken below
          });
        }
        scrollTo(0, 0);
      });
      expect(errors, "runtime errors").toEqual([]);
      const broken =await page.$$eval("img", (imgs) => imgs.filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.src));
      expect(broken, "broken images").toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, "horizontal overflow px").toBeLessThanOrEqual(0);
      const dupes = await page.$$eval("[id]", (els) => { const s = new Set<string>(), d: string[] = []; els.forEach((e) => s.has(e.id) ? d.push(e.id) : s.add(e.id)); return d; });
      expect(dupes, "duplicate ids").toEqual([]);
      expect(await page.content(), "[object Object] leak").not.toContain("[object Object]");
    });

    test("touch targets ≥ 44px on mobile", async ({ page }) => {
      test.skip(!isMobile());
      await visit(page, route);
      const small = await page.$$eval("a, button, input, [role=button], [tabindex='0']", (els) => els
        .filter((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 1 && r.height > 1 /* sr-only inputs: their label is the target */ && cs.visibility !== "hidden" && (r.width < 44 || r.height < 44); })
        .map((e) => `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""} "${(e.textContent ?? "").trim().slice(0, 24)}"`));
      expect(small, "targets under 44×44").toEqual([]);
    });

    test("Telugu legibility floor", async ({ page }) => {
      test.skip(locale() !== "te");
      await visit(page, route);
      const bad = await page.$$eval('[lang="te"], .te', (els) => els.flatMap((e) => {
        const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight);
        const display = /^H1$/.test(e.tagName) || e.classList.contains("hero-title");
        const floor = display ? 1.35 : 1.75;
        const out: string[] = [];
        if (!Number.isNaN(lh) && lh / fs < floor) out.push(`${e.tagName} lh ${(lh / fs).toFixed(2)} < ${floor}`);
        if (cs.letterSpacing !== "normal" && cs.letterSpacing !== "0px") out.push(`${e.tagName} letter-spacing ${cs.letterSpacing}`);
        if (cs.textTransform !== "none") out.push(`${e.tagName} text-transform ${cs.textTransform}`);
        return out;
      }));
      expect(bad).toEqual([]);
    });

    test("text and links show with JavaScript off (spec 9.3)", async ({ browser }) => {
      // A fresh context with scripting disabled. The page's own heading and a paragraph must still be visible.
      const { viewport, deviceScaleFactor, isMobile, hasTouch, reducedMotion } = test.info().project.use;
      const context = await browser.newContext({ javaScriptEnabled: false, viewport, deviceScaleFactor, isMobile, hasTouch, reducedMotion });
      const page = await context.newPage();
      try {
        await page.goto(`/${locale()}${route}`, { waitUntil: "load" });
        await expect(page.locator("h1").first()).toBeVisible();
        await expect(page.locator("main p").first()).toBeVisible();
        await expect(page.getByRole("link").filter({ visible: true }).first()).toBeVisible();
      } finally {
        await context.close();
      }
    });

    test("axe WCAG 2.2 AA: 0 serious/critical", async ({ page }) => {
      await visit(page, route);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      const blocking = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} (${v.nodes.length})`);
      expect(blocking).toEqual([]);
    });
  });
}

test("concept images are visibly labelled", async ({ page }) => {
  await visit(page, "");
  const unlabeled = await page.$$eval('[data-origin="ai-concept"]', (els) => els.filter((e) => !e.closest("figure")?.querySelector("[data-concept-label]")).length);
  expect(unlabeled).toBe(0);
});

test("restricted routes carry no ai-concept media", async ({ page }) => {
  for (const r of ["/mudras", "/kuchipudi"]) {
    await visit(page, r);
    expect(await page.locator('[data-origin="ai-concept"]').count(), r).toBe(0);
  }
});

test("reduced motion freezes canvas and skips curtain", async ({ page }) => {
  test.skip(test.info().project.use.reducedMotion !== "reduce");
  await visit(page, "");
  await expect(page.locator("[data-opening-curtain]")).toHaveCount(0);
  const frozen = await page.evaluate(() => document.documentElement.dataset.motionFrozen === "true");
  expect(frozen).toBe(true);
});

test("LazyIsland recovers from chunk load failure via Retry", async ({ page }) => {
  let allowChunk = false;
  await page.route("**/_next/static/chunks/*.js*", async (route) => {
    if (allowChunk) {
      await route.continue();
      return;
    }
    const response = await route.fetch();
    const body = await response.text();
    if (body.includes("talaAudioUnsupported")) {
      await route.abort("failed");
      return;
    }
    await route.fulfill({ response });
  });

  await page.goto(`/${locale()}/tala`, { waitUntil: "networkidle" });
  const errorBox = page.locator('[data-island-error="tala"]');
  await expect(errorBox).toBeVisible();
  await expect(errorBox).toHaveAttribute("aria-live", "polite");
  await expect(page.locator("[data-tala-ring]")).toBeVisible();

  allowChunk = true;
  await errorBox.getByRole("button").click();
  await expect(page.locator("button[data-tala-ring]")).toBeVisible();
  await expect(errorBox).toHaveCount(0);
});

test("EmbedFacade exposes external YouTube link, poster reset, and error fallback", async ({ page }) => {
  await page.route("https://www.youtube-nocookie.com/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>stub</title>" }),
  );
  await visit(page, "/theatre");

  const firstArticle = page.locator("article[id^='perf-']").first();
  const playBtn = firstArticle.locator("button.embed-play");
  await expect(playBtn).toBeVisible();
  await playBtn.click();

  const iframe = firstArticle.locator("iframe");
  await expect(iframe).toBeVisible();
  const actionBar = firstArticle.locator("[data-embed-actions]");
  await expect(actionBar).toBeVisible();
  await expect(actionBar.locator('a[href^="https://www.youtube.com/watch?v="]')).toBeVisible();

  await actionBar.getByRole("button").click();
  await expect(iframe).toHaveCount(0);
  await expect(playBtn).toBeVisible();

  await playBtn.click();
  await expect(iframe).toBeVisible();
  await iframe.dispatchEvent("error");

  const fallback = firstArticle.locator("[data-embed-fallback]");
  await expect(fallback).toBeVisible();
  await expect(fallback).toHaveAttribute("aria-live", "polite");
  await expect(fallback.locator('a[href^="https://www.youtube.com/watch?v="]')).toBeVisible();
  await fallback.getByRole("button").click();
  await expect(playBtn).toBeVisible();
});

test("TalaMandala shows inline muted hint and unmutes on demand", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("ls-muted", "1"));
  await visit(page, "/tala");

  const ringBtn = page.locator("button[data-tala-ring]");
  await expect(ringBtn).toBeVisible();
  await ringBtn.click();

  const mutedHint = page.locator("[data-tala-muted-hint]");
  await expect(mutedHint).toBeVisible();
  await expect(mutedHint).toHaveAttribute("aria-live", "polite");

  await mutedHint.getByRole("button").click();
  await expect(mutedHint).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem("ls-muted"))).toBe("0");
});

test("TalaMandala shows unsupported-audio notice while keeping visual beats active", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "AudioContext", { value: undefined, configurable: true });
    Object.defineProperty(window, "webkitAudioContext", { value: undefined, configurable: true });
  });
  await visit(page, "/tala");

  const ringBtn = page.locator("button[data-tala-ring]");
  await expect(ringBtn).toBeVisible();
  await expect(ringBtn).toContainText("1 / 8");
  await ringBtn.click();

  const notice = page.locator('[data-tala-notice="unsupported"]');
  await expect(notice).toBeVisible();
  await expect(notice).toHaveAttribute("aria-live", "polite");
  await expect(ringBtn).toContainText("2 / 8");
});
