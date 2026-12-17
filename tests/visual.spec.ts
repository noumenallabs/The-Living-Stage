// Playwright visual regression gate for the zero-JS design specimen on /[locale]/making-of/.
// Runs across all 6 projects in playwright.config.ts: mobile-en, mobile-te, desktop-en, desktop-te,
// mobile-reduced, and desktop-reduced.
import { test, expect } from "@playwright/test";

const locale = () => (test.info().project.metadata.locale as "en" | "te") ?? "en";

test.describe("making-of design specimen visual gate", () => {
  test("renders token polarity, bilingual typography, and motion bars", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console: ${m.text()}`);
    });

    await page.goto(`/${locale()}/making-of`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    const specimen = page.locator("#making-of-design-specimen");
    await expect(specimen).toBeVisible();

    expect(errors, "runtime errors").toEqual([]);

    await expect(page).toHaveScreenshot("making-of-design-specimen.png", {
      fullPage: true,
      animations: "disabled",
      maxDiffPixelRatio: 0.02,
    });
  });
});
