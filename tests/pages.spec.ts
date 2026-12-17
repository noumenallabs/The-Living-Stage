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
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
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
      const broken = await page.$$eval("img", (imgs) =>
        imgs.filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.src),
      );
      expect(broken, "broken images").toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, "horizontal overflow px").toBeLessThanOrEqual(0);
      // Guard against CSS Grid blowouts hidden by `overflow-x: clip` on html/body.
      const clippedBlowouts = await page.evaluate(() => {
        const limit = window.innerWidth + 4;
        const nodes = document.querySelectorAll("section, article, .grid > *");
        const bad: string[] = [];
        for (const el of nodes) {
          if (el.closest(".jati-marquee, .jati-marquee-track")) continue;
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          if (cs.overflowX === "auto" || cs.overflowX === "scroll") continue;
          const r = el.getBoundingClientRect();
          if (r.width <= 1 && r.height <= 1) continue; // sr-only / collapsed
          if (r.right > limit) {
            const cls = typeof el.className === "string" ? el.className.split(/\s+/).slice(0, 3).join(".") : "";
            bad.push(
              `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${cls ? "." + cls : ""} right=${Math.round(r.right)}px > ${window.innerWidth}px`,
            );
          }
        }
        return bad;
      });
      expect(clippedBlowouts, "clipped structural grid/section blowouts").toEqual([]);
      const dupes = await page.$$eval("[id]", (els) => {
        const s = new Set<string>(),
          d: string[] = [];
        els.forEach((e) => (s.has(e.id) ? d.push(e.id) : s.add(e.id)));
        return d;
      });
      expect(dupes, "duplicate ids").toEqual([]);
      expect(await page.content(), "[object Object] leak").not.toContain("[object Object]");
    });

    test("touch targets ≥ 44px on mobile", async ({ page }) => {
      test.skip(!isMobile());
      await visit(page, route);
      const small = await page.$$eval("a, button, input, [role=button], [tabindex='0']", (els) =>
        els
          .filter((e) => {
            const r = e.getBoundingClientRect(),
              cs = getComputedStyle(e);
            return (
              r.width > 1 &&
              r.height > 1 /* sr-only inputs: their label is the target */ &&
              cs.visibility !== "hidden" &&
              (r.width < 44 || r.height < 44)
            );
          })
          .map(
            (e) => `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""} "${(e.textContent ?? "").trim().slice(0, 24)}"`,
          ),
      );
      expect(small, "targets under 44×44").toEqual([]);
    });

    test("Telugu legibility floor", async ({ page }) => {
      test.skip(locale() !== "te");
      await visit(page, route);
      const bad = await page.$$eval('[lang="te"], .te', (els) =>
        els.flatMap((e) => {
          const cs = getComputedStyle(e),
            fs = parseFloat(cs.fontSize),
            lh = parseFloat(cs.lineHeight);
          const display = /^H1$/.test(e.tagName) || e.classList.contains("hero-title");
          const floor = display ? 1.35 : 1.75;
          const out: string[] = [];
          if (!Number.isNaN(lh) && lh / fs < floor) out.push(`${e.tagName} lh ${(lh / fs).toFixed(2)} < ${floor}`);
          if (cs.letterSpacing !== "normal" && cs.letterSpacing !== "0px")
            out.push(`${e.tagName} letter-spacing ${cs.letterSpacing}`);
          if (cs.textTransform !== "none") out.push(`${e.tagName} text-transform ${cs.textTransform}`);
          return out;
        }),
      );
      expect(bad).toEqual([]);
    });

    test("text and links show with JavaScript off (spec 9.3)", async ({ browser }) => {
      // A fresh context with scripting disabled. The page's own heading and a paragraph must still be visible.
      const { viewport, deviceScaleFactor, isMobile, hasTouch, reducedMotion } = test.info().project.use;
      const context = await browser.newContext({
        javaScriptEnabled: false,
        viewport,
        deviceScaleFactor,
        isMobile,
        hasTouch,
        reducedMotion,
      });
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
      const blocking = r.violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${v.id} (${v.nodes.length})`);
      expect(blocking).toEqual([]);
    });
  });
}

test("concept images are visibly labelled", async ({ page }) => {
  await visit(page, "");
  const unlabeled = await page.$$eval(
    '[data-origin="ai-concept"]',
    (els) => els.filter((e) => !e.closest("figure")?.querySelector("[data-concept-label]")).length,
  );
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

test("steady-state home playback mutates no root motion attributes or matchMedia", async ({ page }) => {
  test.skip(test.info().project.use.reducedMotion === "reduce");
  await page.addInitScript(() => sessionStorage.setItem("ls-curtain-seen", "1"));
  await visit(page, "");
  await page.waitForFunction(() => document.documentElement.dataset.motionReady === "true");

  const result = await page.evaluate(
    () =>
      new Promise<{ attrMutations: number; matchMediaCalls: number }>((resolve) => {
        let attrMutations = 0;
        const obs = new MutationObserver((records) => {
          for (const r of records) {
            if (r.type === "attributes") attrMutations += 1;
          }
        });
        obs.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-motion-ready", "data-motion-frozen"],
        });

        let matchMediaCalls = 0;
        const origMatchMedia = window.matchMedia.bind(window);
        window.matchMedia = (q) => {
          matchMediaCalls += 1;
          return origMatchMedia(q);
        };

        let frames = 0;
        const step = () => {
          frames += 1;
          if (frames < 30) {
            requestAnimationFrame(step);
          } else {
            obs.disconnect();
            window.matchMedia = origMatchMedia;
            resolve({ attrMutations, matchMediaCalls });
          }
        };
        requestAnimationFrame(step);
      }),
  );

  expect(result.attrMutations, "steady-state root motion attribute mutations").toBe(0);
  expect(result.matchMediaCalls, "steady-state matchMedia calls").toBe(0);
});

test("reduced-motion toggle freezes and resumes AtmosphericShader cleanly", async ({ page }) => {
  test.skip(test.info().project.use.reducedMotion === "reduce");
  await page.addInitScript(() => sessionStorage.setItem("ls-curtain-seen", "1"));
  await visit(page, "");
  await page.waitForFunction(() => document.documentElement.dataset.motionReady === "true");

  const toggle = page.locator("header button[aria-pressed]").first();
  await toggle.click();

  const frozenState = await page.evaluate(() => ({
    motionFrozen: document.documentElement.dataset.motionFrozen,
    motionReady: document.documentElement.dataset.motionReady,
    unrevealed: Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      (el) => el.dataset.revealed !== "true",
    ).length,
  }));
  expect(frozenState.motionFrozen).toBe("true");
  expect(frozenState.motionReady).toBe("false");
  expect(frozenState.unrevealed).toBe(0);

  // Confirm canvas clearRect is not called while frozen, then resumes when toggled back on.
  const drawCounts = await page.evaluate(async () => {
    const canvas = document.querySelector<HTMLCanvasElement>("canvas.shader-backdrop");
    const ctx = canvas?.getContext("2d");
    if (!ctx) return { hasCanvas: false, whileFrozen: 0, afterResume: 0 };
    let draws = 0;
    const origClear = ctx.clearRect.bind(ctx);
    ctx.clearRect = (...args) => {
      draws += 1;
      return origClear(...args);
    };
    const waitFrames = (n: number) =>
      new Promise<void>((res) => {
        let i = 0;
        const next = () => {
          i += 1;
          if (i < n) requestAnimationFrame(next);
          else res();
        };
        requestAnimationFrame(next);
      });
    await waitFrames(6);
    const whileFrozen = draws;
    draws = 0;
    const btn = document.querySelector<HTMLButtonElement>("header button[aria-pressed]");
    btn?.click();
    await waitFrames(8);
    const afterResume = draws;
    ctx.clearRect = origClear;
    return { hasCanvas: true, whileFrozen, afterResume };
  });

  if (drawCounts.hasCanvas) {
    expect(drawCounts.whileFrozen, "canvas draws while frozen").toBe(0);
    expect(drawCounts.afterResume, "canvas draws after resuming").toBeGreaterThan(0);
  }
  const resumedState = await page.evaluate(() => ({
    motionFrozen: document.documentElement.dataset.motionFrozen,
    motionReady: document.documentElement.dataset.motionReady,
  }));
  expect(resumedState.motionFrozen).toBe("false");
  expect(resumedState.motionReady).toBe("true");
});

test("hero scroll coalesces into rAF with zero querySelector or offsetHeight reads", async ({ page }) => {
  test.skip(test.info().project.use.reducedMotion === "reduce");
  await page.addInitScript(() => sessionStorage.setItem("ls-curtain-seen", "1"));
  await visit(page, "");
  await page.waitForFunction(() => document.documentElement.dataset.motionReady === "true");

  const scrollResult = await page.evaluate(
    () =>
      new Promise<{
        querySelectorCalls: number;
        rectCalls: number;
        offsetHeightReads: number;
      }>((resolve) => {
        const runway = document.querySelector<HTMLElement>("[data-hero-runway]");
        if (!runway) {
          resolve({ querySelectorCalls: 0, rectCalls: 0, offsetHeightReads: 0 });
          return;
        }
        let querySelectorCalls = 0;
        let rectCalls = 0;
        let offsetHeightReads = 0;

        const origQS = document.querySelector.bind(document);
        document.querySelector = ((...args: Parameters<typeof document.querySelector>) => {
          if (typeof args[0] === "string" && args[0].includes("data-hero-runway")) {
            querySelectorCalls += 1;
          }
          return origQS(...args);
        }) as typeof document.querySelector;

        const origRect = runway.getBoundingClientRect.bind(runway);
        runway.getBoundingClientRect = () => {
          rectCalls += 1;
          return origRect();
        };

        const origDesc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight");
        Object.defineProperty(runway, "offsetHeight", {
          configurable: true,
          get() {
            offsetHeightReads += 1;
            return origDesc?.get?.call(this) ?? 0;
          },
        });

        for (let i = 0; i < 20; i += 1) {
          window.dispatchEvent(new Event("scroll"));
        }

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            document.querySelector = origQS;
            runway.getBoundingClientRect = origRect;
            delete (runway as unknown as { offsetHeight?: number }).offsetHeight;
            resolve({ querySelectorCalls, rectCalls, offsetHeightReads });
          });
        });
      }),
  );

  expect(scrollResult.querySelectorCalls, "querySelector calls during scroll").toBe(0);
  expect(scrollResult.offsetHeightReads, "offsetHeight reads during scroll").toBe(0);
  expect(scrollResult.rectCalls, "getBoundingClientRect calls per frame").toBeLessThanOrEqual(1);
});

test("keyboard focus is never obscured by fixed header or mobile dock", async ({ page }) => {
  for (const route of ["", "/atlas", "/archive"]) {
    await visit(page, route);
    await page.evaluate(() => {
      const main = document.querySelector("main");
      if (main instanceof HTMLElement) {
        main.tabIndex = -1;
        main.focus({ preventScroll: true });
      }
    });
    const obscured: string[] = [];
    for (let step = 0; step < 18; step++) {
      await page.keyboard.press("Tab");
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            let lastY = window.scrollY;
            let stable = 0;
            const start = performance.now();
            const check = () => {
              const y = window.scrollY;
              if (Math.abs(y - lastY) < 0.5) stable += 1;
              else {
                stable = 0;
                lastY = y;
              }
              if (stable >= 4 || performance.now() - start > 1000) resolve();
              else requestAnimationFrame(check);
            };
            requestAnimationFrame(check);
          }),
      );
      const issue = await page.evaluate(() => {
        const el = document.activeElement;
        if (!(el instanceof HTMLElement) || !el.closest("main")) return null;
        const r = el.getBoundingClientRect();
        if (r.width <= 1 || r.height <= 1) return null;
        const header = document.querySelector(".site-top-bar");
        const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
        const dock = document.querySelector(".site-dock");
        const dockRect = dock && getComputedStyle(dock).display !== "none" ? dock.getBoundingClientRect() : null;
        if (r.top < headerBottom - 1) {
          return `top ${Math.round(r.top)} < headerBottom ${Math.round(headerBottom)} on ${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 24)}"`;
        }
        if (dockRect && dockRect.height > 0 && r.bottom > dockRect.top + 1) {
          return `bottom ${Math.round(r.bottom)} > dockTop ${Math.round(dockRect.top)} on ${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 24)}"`;
        }
        return null;
      });
      if (issue) obscured.push(`${route || "/"}: ${issue}`);
    }
    expect(obscured, "focused elements obscured by fixed chrome").toEqual([]);
  }
});
