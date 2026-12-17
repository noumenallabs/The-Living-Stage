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

test("desktop TopBar marks active route with aria-current", async ({ page }) => {
  test.skip(isMobile());
  for (const r of ["", "/mudras", "/navarasa", "/archive"]) {
    await visit(page, r);
    const activeLinks = page.locator('header nav a[aria-current="page"]');
    await expect(activeLinks).toHaveCount(1);
    const expectedHref = `/${locale()}${r}/`;
    await expect(activeLinks.first()).toHaveAttribute("href", expectedHref);
  }
});

test("mudra grid aligns subgrid rows on desktop and keeps zero overflow", async ({ page }) => {
  await visit(page, "/mudras");
  const gridOverflow = await page.$eval(".mudra-grid", (el) => el.scrollWidth - el.clientWidth);
  expect(gridOverflow, ".mudra-grid horizontal overflow").toBeLessThanOrEqual(0);

  const footerOverflow = await page.$eval("footer", (el) => el.scrollWidth - el.clientWidth);
  expect(footerOverflow, "footer horizontal overflow").toBeLessThanOrEqual(0);

  if (!isMobile()) {
    const firstRowClaimTops = await page.$$eval(".mudra-grid .mudra-claim", (els) =>
      els.slice(0, 4).map((e) => Math.round(e.getBoundingClientRect().top)),
    );
    expect(firstRowClaimTops.length).toBe(4);
    const maxDelta = Math.max(...firstRowClaimTops) - Math.min(...firstRowClaimTops);
    expect(maxDelta, "subgrid claim top alignment delta px").toBeLessThanOrEqual(1);
  }
});

test("Telugu pages keep tabular-nums and tracking on lang=en numeric readouts", async ({ page }) => {
  test.skip(locale() !== "te");
  await visit(page, "/mudras");
  const styles = await page.$eval('.mudra-group-count[lang="en"]', (el) => {
    const cs = getComputedStyle(el);
    return {
      variant: cs.fontVariantNumeric,
      tracking: parseFloat(cs.letterSpacing) || 0,
    };
  });
  expect(styles.variant).toContain("tabular-nums");
  expect(styles.tracking).toBeGreaterThan(0);
});
