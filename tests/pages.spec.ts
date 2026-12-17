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

  // Canvas unmounts under reduced motion; toggling back on restores canvas and active animation.
  await toggle.click();
  await page.waitForFunction(() => document.documentElement.dataset.motionReady === "true");

  const resumedState = await page.evaluate(async () => {
    const canvas = document.querySelector<HTMLCanvasElement>("canvas.shader-backdrop");
    const ctx = canvas?.getContext("2d");
    let afterResume = 0;
    if (ctx) {
      const origClear = ctx.clearRect.bind(ctx);
      ctx.clearRect = (...args) => {
        afterResume += 1;
        return origClear(...args);
      };
      await new Promise<void>((res) => {
        let i = 0;
        const next = () => {
          i += 1;
          if (i < 8) requestAnimationFrame(next);
          else res();
        };
        requestAnimationFrame(next);
      });
      ctx.clearRect = origClear;
    }
    return {
      hasCanvas: Boolean(ctx),
      afterResume,
      motionFrozen: document.documentElement.dataset.motionFrozen,
      motionReady: document.documentElement.dataset.motionReady,
    };
  });
  expect(resumedState.motionFrozen).toBe("false");
  expect(resumedState.motionReady).toBe("true");
  if (resumedState.hasCanvas) {
    expect(resumedState.afterResume, "canvas draws after resuming").toBeGreaterThan(0);
  }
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

  const notice = page.locator("[data-tala-notice]");
  await expect(notice).toBeVisible();
  await expect(notice).toHaveAttribute("aria-live", "polite");
  await expect(ringBtn).toContainText("2 / 8");
});

test("manual reduced-motion toggle reveals acts, disables smooth scroll, persists on reload, and restores live", async ({
  page,
}) => {
  test.skip(test.info().project.use.reducedMotion === "reduce");
  await visit(page, "");

  const toggle = page.locator("header button[aria-pressed]").first();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");

  // Enable reduced motion live
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  const reducedState = await page.evaluate(() => {
    const html = document.documentElement;
    const reveals = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const wipes = Array.from(document.querySelectorAll<HTMLElement>("[data-act-wipe]"));
    return {
      stored: localStorage.getItem("ls-reduced-motion"),
      reducedMotion: html.dataset.reducedMotion,
      motionFrozen: html.dataset.motionFrozen,
      motionReady: html.dataset.motionReady,
      scrollBehavior: getComputedStyle(html).scrollBehavior,
      canvasCount: document.querySelectorAll("canvas.shader-backdrop").length,
      allRevealed: reveals.length > 0 && reveals.every((el) => el.dataset.revealed === "true"),
      allUnclipped:
        wipes.length > 0 &&
        wipes.every((el) => {
          const clip = getComputedStyle(el).clipPath;
          return el.dataset.wiped === "true" && (clip === "none" || clip === "inset(0px)");
        }),
    };
  });

  expect(reducedState.stored).toBe("true");
  expect(reducedState.reducedMotion).toBe("true");
  expect(reducedState.motionFrozen).toBe("true");
  expect(reducedState.motionReady).toBe("false");
  expect(reducedState.scrollBehavior).toBe("auto");
  expect(reducedState.canvasCount).toBe(0);
  expect(reducedState.allRevealed).toBe(true);
  expect(reducedState.allUnclipped).toBe(true);

  // Reload and confirm persistence
  await page.reload({ waitUntil: "networkidle" });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  const afterReload = await page.evaluate(() => ({
    reducedMotion: document.documentElement.dataset.reducedMotion,
    motionFrozen: document.documentElement.dataset.motionFrozen,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
  }));
  expect(afterReload.reducedMotion).toBe("true");
  expect(afterReload.motionFrozen).toBe("true");
  expect(afterReload.scrollBehavior).toBe("auto");

  // Re-enable motion without reload
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  const restored = await page.evaluate(() => ({
    stored: localStorage.getItem("ls-reduced-motion"),
    reducedMotion: document.documentElement.dataset.reducedMotion,
    motionFrozen: document.documentElement.dataset.motionFrozen,
    motionReady: document.documentElement.dataset.motionReady,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
  }));
  expect(restored.stored).toBe("false");
  expect(restored.reducedMotion).toBe("false");
  expect(restored.motionFrozen).toBe("false");
  expect(restored.motionReady).toBe("true");
  expect(restored.scrollBehavior).toBe("smooth");
});
