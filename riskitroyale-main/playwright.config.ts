import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4301";
const executablePath = process.env.ROYAL_CHROMIUM_PATH;
const launchOptions = executablePath ? { executablePath, args: ["--no-sandbox"] } : undefined;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45000,
  expect: { timeout: 10000 },
  workers: 1,
  outputDir: "test-results/fixtures",
  use: { baseURL, ...devices["Desktop Chrome"], launchOptions, trace: "retain-on-failure" },
  webServer: {
    command: `pnpm dev --hostname 127.0.0.1 --port ${new URL(baseURL).port}`,
    url: baseURL + "/command-center",
    timeout: 90000,
  },
});
