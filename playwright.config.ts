import { defineConfig, devices } from "@playwright/test";

const mobile = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const desktop = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0, // flaky = failing. No retries.
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: "http://localhost:4173", ...devices["Desktop Chrome"] },
  webServer: { command: "pnpm exec serve out -l 4173", port: 4173, reuseExistingServer: false },
  projects: [
    { name: "mobile-en", use: mobile, metadata: { locale: "en" } },
    { name: "mobile-te", use: mobile, metadata: { locale: "te" } },
    { name: "desktop-en", use: desktop, metadata: { locale: "en" } },
    { name: "desktop-te", use: desktop, metadata: { locale: "te" } },
    { name: "mobile-reduced", use: { ...mobile, reducedMotion: "reduce" }, metadata: { locale: "en" } },
    { name: "desktop-reduced", use: { ...desktop, reducedMotion: "reduce" }, metadata: { locale: "te" } },
  ],
});
