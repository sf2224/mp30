import { defineConfig, devices } from "@playwright/test";

const local = process.env.PW_CHROMIUM_PATH;
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: process.env.BASE_URL || "http://localhost:4173", trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: process.env.BASE_URL ? undefined : { command: "python3 -m http.server 4173 -d out", port: 4173, reuseExistingServer: true },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], ...(local ? { launchOptions: { executablePath: local } } : {}) } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"], ...(local ? { launchOptions: { executablePath: local } } : {}) } },
    ...(local ? [] : [
      { name: "webkit", use: { ...devices["Desktop Safari"] } },
      { name: "mobile-safari", use: { ...devices["iPhone 14"] } },
      { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    ]),
  ],
});
