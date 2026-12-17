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

  const getToggle = async () => {
    if (isMobile()) {
      const sheet = page.locator("#mobile-more-sheet");
      if (!(await sheet.isVisible())) {
        await page.locator('nav.site-dock button[aria-controls="mobile-more-sheet"]').click();
        await expect(sheet).toBeVisible();
      }
      return sheet.locator("button[data-mobile-motion-toggle]");
    }
    return page.locator("header button[aria-pressed]").first();
  };

  let toggle = await getToggle();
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
  toggle = await getToggle();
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

test("making-of design specimen renders from content with draft and Telugu machine-draft notice", async ({ page }) => {
  await visit(page, "/making-of");
  const specimen = page.locator("#making-of-design-specimen");
  await expect(specimen).toBeVisible();
  const notice = specimen.locator('[role="note"]');
  await expect(notice).toBeVisible();
  if (locale() === "te") {
    await expect(notice).toContainText("యంత్ర సహాయంతో");
  }
  await expect(specimen.locator("#specimen-tokens article")).toHaveCount(2);
  await expect(specimen.locator("#specimen-typography")).toBeVisible();
  await expect(specimen.locator("#specimen-motion li")).toHaveCount(6);
});

const THEME_ROUTES = ["", "/traditions/kuchipudi", "/theatre", "/mudras", "/tala", "/search"] as const;

test.describe("unified light & dark theme", () => {
  test("cycles system -> light -> dark, syncs theme-color meta, and persists across reload", async ({ page }) => {
    await visit(page, "");

    const toggle = page.locator("header button[data-theme-toggle]");
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("data-theme-pref", "system");

    // System -> Light
    await toggle.click();
    await expect(toggle).toHaveAttribute("data-theme-pref", "light");
    const lightState = await page.evaluate(() => ({
      stored: localStorage.getItem("tls-theme"),
      dataTheme: document.documentElement.dataset.theme,
      themeColor:
        document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])')?.content ??
        document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    expect(lightState.stored).toBe("light");
    expect(lightState.dataTheme).toBe("light");
    expect(lightState.themeColor).toBe("#F3EFE7");
    expect(lightState.bodyBg).toBe("rgb(243, 239, 231)");

    // Reload and confirm light theme persists with zero-FOUC bootstrap
    await page.reload({ waitUntil: "networkidle" });
    await expect(toggle).toHaveAttribute("data-theme-pref", "light");
    const lightAfterReload = await page.evaluate(() => ({
      dataTheme: document.documentElement.dataset.theme,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    expect(lightAfterReload.dataTheme).toBe("light");
    expect(lightAfterReload.bodyBg).toBe("rgb(243, 239, 231)");

    // Light -> Dark
    await toggle.click();
    await expect(toggle).toHaveAttribute("data-theme-pref", "dark");
    const darkState = await page.evaluate(() => ({
      stored: localStorage.getItem("tls-theme"),
      dataTheme: document.documentElement.dataset.theme,
      themeColor:
        document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])')?.content ??
        document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    expect(darkState.stored).toBe("dark");
    expect(darkState.dataTheme).toBe("dark");
    expect(darkState.themeColor).toBe("#0D0C0A");
    expect(darkState.bodyBg).toBe("rgb(13, 12, 10)");

    // Reload and confirm dark theme persists
    await page.reload({ waitUntil: "networkidle" });
    await expect(toggle).toHaveAttribute("data-theme-pref", "dark");
    const darkAfterReload = await page.evaluate(() => ({
      dataTheme: document.documentElement.dataset.theme,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    expect(darkAfterReload.dataTheme).toBe("dark");
    expect(darkAfterReload.bodyBg).toBe("rgb(13, 12, 10)");
  });

  for (const mode of ["light", "dark"] as const) {
    test(`axe WCAG 2.2 AA has zero serious/critical violations in ${mode} mode across key routes`, async ({ page }) => {
      test.skip(test.info().project.use.reducedMotion === "reduce");
      await page.addInitScript((m: string) => {
        localStorage.setItem("tls-theme", m);
      }, mode);

      const expectedBg = mode === "light" ? "rgb(243, 239, 231)" : "rgb(13, 12, 10)";
      const expectedMeta = mode === "light" ? "#F3EFE7" : "#0D0C0A";

      for (const route of THEME_ROUTES) {
        await visit(page, route);
        const state = await page.evaluate(() => ({
          dataTheme: document.documentElement.dataset.theme,
          bodyBg: getComputedStyle(document.body).backgroundColor,
          themeColor:
            document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])')?.content ??
            document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content,
        }));
        expect(state.dataTheme, `${route} data-theme`).toBe(mode);
        expect(state.bodyBg, `${route} body background`).toBe(expectedBg);
        expect(state.themeColor, `${route} theme-color`).toBe(expectedMeta);

        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(
          serious.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 3).map((n) => n.html) })),
          `axe violations on /${locale()}${route} in ${mode} mode`,
        ).toEqual([]);
      }
    });
  }
});

test.describe("Phase 2 & 3 mobile shell, audio mini-bar, filter sheets, tablet split-pane, and PWA", () => {
  test("contextual mobile app bar shows Back button and localized route title on sub-routes", async ({ page }) => {
    test.skip(!isMobile() || test.info().project.use.reducedMotion === "reduce");
    await visit(page, "");
    await expect(page.locator("header button[data-mobile-back]")).toHaveCount(0);

    for (const sub of ["/kuchipudi", "/search"] as const) {
      await visit(page, sub);
      const backBtn = page.locator("header button[data-mobile-back]");
      const title = page.locator("header [data-mobile-route-title]");
      await expect(backBtn).toBeVisible();
      await expect(title).toBeVisible();
      const box = await backBtn.boundingBox();
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect((await title.textContent())?.trim().length ?? 0).toBeGreaterThan(0);
    }
  });

  test("BottomSheet locks body scroll, dismisses via swipe/close, and active tab scrolls to top", async ({ page }) => {
    test.skip(!isMobile() || test.info().project.use.reducedMotion === "reduce");
    await visit(page, "");

    const moreBtn = page.locator('nav.site-dock button[aria-controls="mobile-more-sheet"]');
    await moreBtn.click();
    const sheet = page.locator("#mobile-more-sheet");
    await expect(sheet).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");

    // Swipe down > 80px on handle to dismiss
    const handle = sheet.locator("[data-sheet-handle]");
    const hBox = await handle.boundingBox();
    expect(hBox).not.toBeNull();
    if (hBox) {
      await page.mouse.move(hBox.x + hBox.width / 2, hBox.y + 8);
      await page.mouse.down();
      await page.mouse.move(hBox.x + hBox.width / 2, hBox.y + 130, { steps: 6 });
      await page.mouse.up();
    }
    await expect(sheet).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");

    // Scroll down then tap active Home tab to scroll back to top
    await page.evaluate(() => window.scrollTo(0, 600));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await page.locator('nav.site-dock a[aria-current="page"]').click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(10);
  });

  test("keyboard focus hides MobileDock on /search and restores it on blur", async ({ page }) => {
    test.skip(!isMobile() || test.info().project.use.reducedMotion === "reduce");
    await visit(page, "/search");
    const dock = page.locator("nav.site-dock");
    await expect(dock).toHaveAttribute("data-dock-hidden", "false");

    const input = page.locator("#museum-search-input");
    await input.focus();
    await expect(dock).toHaveAttribute("data-dock-hidden", "true");

    await input.blur();
    await expect(dock).toHaveAttribute("data-dock-hidden", "false");
  });

  test("global AudioMiniBar appears when Tanpura is active off /tala and stops audio cleanly", async ({ page }) => {
    test.skip(test.info().project.use.reducedMotion === "reduce");
    await visit(page, "/tala");

    // Start Tanpura drone
    const tanpuraBtn = page.locator("main").getByRole("button", { name: /tanpura|తంబురా/i });
    await tanpuraBtn.click();
    await expect(tanpuraBtn).toHaveAttribute("aria-pressed", "true");

    // On /tala itself, mini-bar should stay hidden
    await expect(page.locator("[data-audio-minibar]")).toHaveCount(0);

    // Client-side navigation away from /tala to /theatre
    const theatreLink = isMobile()
      ? page.locator(`nav.site-dock a[href="/${locale()}/theatre/"]`)
      : page.locator(`header nav a[href="/${locale()}/theatre/"]`);
    await theatreLink.click();
    await page.waitForURL(`**/${locale()}/theatre/**`);

    const miniBar = page.locator("[data-audio-minibar]");
    await expect(miniBar).toBeVisible();
    await expect(miniBar.locator(`a[href="/${locale()}/tala/"]`)).toBeVisible();

    const stopBtn = miniBar.locator("[data-audio-minibar-stop]");
    const box = await stopBtn.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);

    await stopBtn.click();
    await expect(miniBar).toHaveCount(0);
  });

  test("mobile filter BottomSheet works on /search and /archive with JS-off inline fallback", async ({
    page,
    browser,
  }) => {
    test.skip(!isMobile() || test.info().project.use.reducedMotion === "reduce");

    // Search mobile filter sheet
    await visit(page, "/search");
    const searchTrigger = page.locator("[data-filter-sheet-trigger]");
    await expect(searchTrigger).toBeVisible();
    await searchTrigger.click();
    const searchSheet = page.locator("#search-filter-sheet");
    await expect(searchSheet).toBeVisible();
    await searchSheet.locator("#search-tier-select-sheet").selectOption("T1");
    await searchSheet.getByRole("button").last().click();
    await expect(searchSheet).toHaveCount(0);
    await expect(page.locator("[data-active-filter-chips]")).toContainText("T1");

    // Archive mobile filter sheet
    await visit(page, "/archive");
    const archiveTrigger = page.locator("[data-filter-sheet-trigger]");
    await expect(archiveTrigger).toBeVisible();
    await archiveTrigger.click();
    const archiveSheet = page.locator("#archive-filter-sheet");
    await expect(archiveSheet).toBeVisible();
    await archiveSheet.locator("#archive-filter-tier-sheet").selectOption("T1");
    await archiveSheet.getByRole("button").last().click();
    await expect(archiveSheet).toHaveCount(0);
    await expect(page.locator("[data-active-filter-chips]")).toContainText("T1");

    // JS-off inline fallback: selects stay visible inline when JS is disabled
    const noJsCtx = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const noJsPage = await noJsCtx.newPage();
    try {
      await noJsPage.goto(`/${locale()}/search/`, { waitUntil: "load" });
      await expect(noJsPage.locator("#search-tier-select")).toBeVisible();
      await noJsPage.goto(`/${locale()}/archive/`, { waitUntil: "load" });
      await expect(noJsPage.locator("#archive-filter-tier")).toBeVisible();
    } finally {
      await noJsCtx.close();
    }
  });

  test("tablet 768x1024 renders 2-column split-pane layouts without horizontal overflow", async ({ browser }) => {
    test.skip(isMobile() || test.info().project.use.reducedMotion === "reduce");
    const ctx = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    const page = await ctx.newPage();
    try {
      const checks = [
        { route: "/atlas", sel: '[data-tablet-split="atlas"]' },
        { route: "/tala", sel: '[data-tablet-split="tala"]' },
        { route: "/navarasa", sel: '[data-tablet-split="navarasa"]' },
        { route: "/kuchipudi", sel: '[data-tablet-split="dossier"]' },
      ] as const;

      for (const { route, sel } of checks) {
        await page.goto(`/${locale()}${route}/`, { waitUntil: "networkidle" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `tablet overflow on ${route}`).toBeLessThanOrEqual(0);

        const cols = await page.locator(sel).evaluate((el) => {
          const kids = Array.from(el.children).filter((c) => {
            const r = c.getBoundingClientRect();
            return r.width > 1 && r.height > 1;
          });
          if (kids.length < 2) return { sideBySide: false };
          const a = kids[0]!.getBoundingClientRect();
          const b = kids[1]!.getBoundingClientRect();
          const horizontalSep = Math.abs(a.left - b.left) > 100;
          const verticalOverlap = a.top < b.bottom && b.top < a.bottom;
          return { sideBySide: horizontalSep && verticalOverlap };
        });
        expect(cols.sideBySide, `tablet 2-column split on ${route}`).toBe(true);
      }
    } finally {
      await ctx.close();
    }
  });

  test("PWA service worker (/sw.js), bilingual offline pages, and manifest.webmanifest are valid", async ({
    page,
    request,
  }) => {
    test.skip(test.info().project.use.reducedMotion === "reduce");
    const swRes = await request.get("/sw.js");
    expect(swRes.status()).toBe(200);
    const swText = await swRes.text();
    expect(swText).toContain("caches.open");
    expect(swText).toMatch(/const CACHE_NAME = "tls-[0-9a-f]{12}";/);
    expect(swText).not.toContain("<style");

    const loc = locale(test.info());
    await page.goto(`/${loc}/offline/`, { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("lang", loc);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(`main a[href="/${loc}/"]`)).toBeVisible();

    const manRes = await request.get("/manifest.webmanifest");
    expect(manRes.status()).toBe(200);
    const manifest = (await manRes.json()) as { orientation?: string; shortcuts?: unknown[] };
    expect(manifest.orientation).toBe("any");
    expect(Array.isArray(manifest.shortcuts)).toBe(true);
    expect(manifest.shortcuts?.length ?? 0).toBeGreaterThanOrEqual(4);
  });
});
