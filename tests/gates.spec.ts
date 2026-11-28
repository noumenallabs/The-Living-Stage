// Gate G9 (Spec v9 §7, §8.1). Projects: mobile-390 / desktop-1440 × en / te × reduced-motion (see playwright.config.ts).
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
      expect(errors, "runtime errors").toEqual([]);
      const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.src));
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
        .filter((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && cs.visibility !== "hidden" && (r.width < 44 || r.height < 44); })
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

test("revocation fixture: media gone, transcript + sources stay", async ({ page }) => {
  await visit(page, "/study/fixture-revoked");
  await expect(page.locator("video, [data-study-media]")).toHaveCount(0);
  await expect(page.locator("[data-revocation-placard]")).toBeVisible();
  expect(await page.locator("[data-transcript-line]").count()).toBeGreaterThan(0);
  expect(await page.locator("[data-source-link]").count()).toBeGreaterThanOrEqual(1);
});

test("reduced motion freezes canvas and skips curtain", async ({ page }) => {
  test.skip(test.info().project.use.reducedMotion !== "reduce");
  await visit(page, "");
  await expect(page.locator("[data-opening-curtain]")).toHaveCount(0);
  const frozen = await page.evaluate(() => document.documentElement.dataset.motionFrozen === "true");
  expect(frozen).toBe(true);
});
