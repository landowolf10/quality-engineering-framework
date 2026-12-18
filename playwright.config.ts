import { environmentConfig } from "./src/config/environment.config.js";
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",

  fullyParallel: true,

  forbidOnly: Boolean(process.env.CI),

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 2 : undefined,

  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ["junit", { outputFile: "test-results/junit.xml" }],
  ],

  use: {
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",
      testMatch: "**/ui/**/*.spec.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      testMatch: "**/ui/**/*.spec.ts",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      testMatch: "**/ui/**/*.spec.ts",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "api-external",
      testMatch: [
        "**/api/external/**/*.spec.ts",
        "**/api/example.spec.ts",
      ],
      use: {
        baseURL: environmentConfig.apiBaseUrl,
      },
    },
    {
      name: "api-local",
      testMatch: "**/api/local/**/*.spec.ts",
    },
  ],
});
