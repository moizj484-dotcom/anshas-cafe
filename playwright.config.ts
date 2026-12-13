import { defineConfig, devices } from "@playwright/test";

const base = process.env.E2E_BASE_URL ?? "http://localhost:3000";

// Journeys, admin and API specs run on desktop only (they consume the in-memory rate-limit budget);
// responsive + accessibility specs run on all three viewports.
export default defineConfig({
  testDir: "e2e", fullyParallel: false, workers: 1, retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: base, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, testIgnore: /responsive/ },
    { name: "tablet", use: { ...devices["Desktop Chrome"], viewport: { width: 820, height: 1180 } }, testMatch: /responsive/ },
    { name: "mobile", use: { ...devices["Pixel 5"] }, testMatch: /responsive/ },
  ],
  webServer: process.env.E2E_BASE_URL ? undefined : { command: "npm run build && npm run start", url: base, reuseExistingServer: !process.env.CI, timeout: 300_000 },
});
