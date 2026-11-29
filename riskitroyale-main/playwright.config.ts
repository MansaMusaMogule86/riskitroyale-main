import { defineConfig, devices } from "@playwright/test";

const live = process.env.ROYAL_E2E_LIVE === "1";
const baseURL = live ? "http://127.0.0.1:4300" : "http://127.0.0.1:4301";
const executablePath = process.env.ROYAL_CHROMIUM_PATH;
const launchOptions = executablePath ? { executablePath, args: ["--no-sandbox"] } : undefined;

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: live ? "*.live.spec.ts" : "workspace.spec.ts",
  timeout: 45000,
  expect: { timeout: 10000 },
  workers: 1,
  outputDir: live ? "test-results/live" : "test-results/fixtures",
  use: { baseURL, ...devices["Desktop Chrome"], launchOptions, trace: "retain-on-failure" },
  webServer: {
    command: `pnpm dev --hostname 127.0.0.1 --port ${new URL(baseURL).port}`,
    url: baseURL + "/login",
    env: { ROYAL_LOCAL_DEMO: live ? "0" : "1", ROYAL_APP_ORIGIN: baseURL },
    timeout: 90000,
  },
});
