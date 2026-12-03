import { defineConfig, devices } from "@playwright/test";

const port = 3100;
const baseURL = `http://127.0.0.1:${String(port)}`;

export default defineConfig({
  testMatch: "**/*.e2e.ts",
  testIgnore: ["**/node_modules/**", "**/.next/**"],
  forbidOnly: true,
  workers: 1,
  reporter: [["list"], ["json", { outputFile: "reports/e2e.json" }]],
  use: {
    baseURL,
  },
  projects: [
    { name: "setup", testMatch: "playwright/auth.setup.ts" },
    {
      name: "light",
      grepInvert: /@dark/,
      use: {
        ...devices["Desktop Chrome"],
        colorScheme: "light",
        storageState: "playwright/.auth/admin.json",
      },
      dependencies: ["setup"],
    },
    {
      name: "dark",
      grepInvert: /@light/,
      use: { ...devices["Desktop Chrome"], colorScheme: "dark", storageState: "playwright/.auth/admin.json" },
      dependencies: ["setup"],
    },
  ],
  webServer: {
    command: `pnpm --filter @kui/web start --port ${String(port)}`,
    url: baseURL,
    reuseExistingServer: false,
    env: {
      BETTER_AUTH_URL: baseURL,
      BETTER_AUTH_SECRET: "kui-e2e-placeholder-secret-32chars",
      KUI_DEV_SEED_PASSWORD: "kui-dev-seed",
    },
  },
});
