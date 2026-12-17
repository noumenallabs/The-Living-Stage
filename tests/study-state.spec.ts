import { test, expect, type Page } from "@playwright/test";

async function clickLocaleSwitchToTe(page: Page) {
  if (test.info().project.name.startsWith("mobile")) {
    await page.locator('nav.site-dock button[aria-controls="mobile-more-sheet"]').click();
    await page.locator('#mobile-more-sheet a[hrefLang="te"]').click();
  } else {
    await page.locator('header a[hrefLang="te"]').click();
  }
}

test.describe("URL-state sync and bilingual Share button", () => {
  test("Navarasa deep link selects Karuna, updates URL via replaceState, and survives LocaleSwitch", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/en/navarasa/?rasa=karuna", { waitUntil: "networkidle" });
    const karunaTab = page.locator("#rasa-tab-karuna");
    await expect(karunaTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#rasa-panel h2")).toHaveText("Karuna");

    // Switching locale via LocaleSwitch preserves ?rasa=karuna
    await clickLocaleSwitchToTe(page);
    await page.waitForURL(/\/te\/navarasa\/?\?rasa=karuna/);
    await expect(page.locator("#rasa-tab-karuna")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#rasa-panel h2")).toHaveText("కరుణ");

    // Tab selection updates URL via history.replaceState (history.length unchanged)
    const historyBefore = await page.evaluate(() => window.history.length);
    await page.locator("#rasa-tab-veera").click();
    await expect(page).toHaveURL(/\/te\/navarasa\/?\?rasa=veera/);
    const historyAfter = await page.evaluate(() => window.history.length);
    expect(historyAfter).toBe(historyBefore);
    expect(errors).toEqual([]);
  });

  test("Tala deep link initializes Teentaal at 120 BPM without autoplay and updates URL on interaction", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/en/tala/?tala=teentaal&bpm=120", { waitUntil: "networkidle" });
    const teentaalBtn = page.getByRole("button", { name: "Teentaal (16)" });
    await expect(teentaalBtn).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("120 BPM")).toBeVisible();
    // Must not autoplay audio on load
    await expect(page.getByRole("button", { name: "Start Cycle" })).toBeVisible();

    const historyBefore = await page.evaluate(() => window.history.length);
    const slider = page.locator('input[type="range"]');
    await slider.fill("132");
    await expect(page).toHaveURL(/tala=teentaal/);
    await expect(page).toHaveURL(/bpm=132/);
    expect(await page.evaluate(() => window.history.length)).toBe(historyBefore);

    await page.getByRole("button", { name: "Rupaka (6)" }).click();
    await expect(page).toHaveURL(/tala=rupaka/);
    await expect(page).toHaveURL(/bpm=96/);
    expect(errors).toEqual([]);
  });

  test("Home page does not write query parameters on initial render", async ({ page }) => {
    await page.goto("/en/", { waitUntil: "networkidle" });
    // Any key ends the opening curtain immediately; then scroll to Act V to hydrate TalaMandala
    await page.keyboard.press("Escape");
    await page.evaluate(() => {
      document.getElementById("act-5")?.scrollIntoView({ behavior: "instant", block: "start" });
    });
    await expect(page.getByRole("button", { name: "Start Cycle" })).toBeVisible();
    expect(await page.evaluate(() => window.location.search)).toBe("");
  });

  test("Theatre deep link ?perf and ?t prepares timestamp without autoplay, survives LocaleSwitch, and plays at timecode", async ({
    page,
  }) => {
    await page.goto("/en/theatre/?perf=kuchipudi&t=42", { waitUntil: "networkidle" });
    const kuchipudi = page.locator("#perf-kuchipudi");
    const kathakali = page.locator("#perf-kathakali");

    // Must NOT mount an iframe automatically on page load
    await expect(kuchipudi.locator("iframe")).toHaveCount(0);
    await expect(kuchipudi.locator(".embed-play")).toContainText("0:42");
    await expect(kathakali.locator(".embed-play")).not.toContainText("0:42");

    // Switch locale to Telugu: preserves ?perf=kuchipudi&t=42 without autoplay
    await clickLocaleSwitchToTe(page);
    await page.waitForURL(/\/te\/theatre\/?\?perf=kuchipudi&t=42/);
    await expect(kuchipudi.locator("iframe")).toHaveCount(0);
    await expect(kuchipudi.locator(".embed-play")).toContainText("0:42");

    // Explicit visitor activation mounts iframe at start=42
    await kuchipudi.locator(".embed-play").click();
    await expect(kuchipudi.locator("iframe")).toHaveAttribute("src", /start=42/);
  });

  test("Tradition dossier deep link ?t prepares timestamp without autoplay and DossierHeader renders Share button", async ({
    page,
  }) => {
    await page.goto("/en/traditions/kuchipudi/?t=42", { waitUntil: "networkidle" });
    await expect(page.locator("header [data-share-button]")).toBeVisible();

    const kuchipudi = page.locator("#perf-kuchipudi");
    await expect(kuchipudi.locator("iframe")).toHaveCount(0);
    await expect(kuchipudi.locator(".embed-play")).toContainText("0:42");

    // Switch locale to Telugu: preserves ?t=42
    await clickLocaleSwitchToTe(page);
    await page.waitForURL(/\/te\/traditions\/kuchipudi\/?\?t=42/);
    await expect(kuchipudi.locator("iframe")).toHaveCount(0);
    await expect(kuchipudi.locator(".embed-play")).toContainText("0:42");
  });

  test("Share button copies URL to clipboard with localized feedback in EN and TE, and uses navigator.share when supported", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    // EN clipboard fallback (navigator.share undefined in desktop Chromium)
    await page.goto("/en/navarasa/?rasa=karuna", { waitUntil: "networkidle" });
    const shareBtnEn = page.locator("#rasa-panel [data-share-button]");
    await shareBtnEn.click();
    await expect(shareBtnEn).toContainText("Link copied");
    const copiedEn = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedEn).toContain("/en/navarasa/?rasa=karuna");

    // TE clipboard fallback
    await page.goto("/te/navarasa/?rasa=karuna", { waitUntil: "networkidle" });
    const shareBtnTe = page.locator("#rasa-panel [data-share-button]");
    await shareBtnTe.click();
    await expect(shareBtnTe).toContainText("లింక్ కాపీ అయింది");
    const copiedTe = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedTe).toContain("/te/navarasa/?rasa=karuna");

    // Web Share API invocation when supported
    await page.addInitScript(() => {
      (window as unknown as { __shared?: unknown }).__shared = null;
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data: unknown) => {
          (window as unknown as { __shared?: unknown }).__shared = data;
        },
      });
    });
    await page.goto("/en/tala/?tala=teentaal&bpm=120", { waitUntil: "networkidle" });
    await page.locator('[data-moment="tala-strike"] [data-share-button]').click();
    const shared = await page.evaluate(() => (window as unknown as { __shared?: { url?: string } }).__shared);
    expect(shared?.url).toContain("/en/tala/?tala=teentaal&bpm=120");
  });

  test("Invalid query parameters fall back cleanly without runtime errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/en/navarasa/?rasa=unknown&bpm=999", { waitUntil: "networkidle" });
    await expect(page.locator("#rasa-tab-shringara")).toHaveAttribute("aria-selected", "true");

    await page.goto("/en/tala/?tala=unknown&bpm=999", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: "Adi (8)" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("220 BPM")).toBeVisible();

    await page.goto("/en/tala/?tala=unknown&bpm=abc", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: "Adi (8)" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("92 BPM")).toBeVisible();

    await page.goto("/en/theatre/?perf=kuchipudi&t=-5", { waitUntil: "networkidle" });
    await expect(page.locator('button[data-active-timecode="true"]')).toHaveCount(0);
    await expect(page.locator("iframe")).toHaveCount(0);

    expect(errors).toEqual([]);
  });
});
