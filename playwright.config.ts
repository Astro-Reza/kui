import { defineConfig, devices } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testMatch: "**/*.e2e.ts",
  testIgnore: ["**/node_modules/**", "**/.next/**"],
  forbidOnly: true,
  reporter: [["list"], ["json", { outputFile: "reports/e2e.json" }]],
  use: {
    baseURL: `http://localhost:${String(port)}`,
  },
  projects: [
    { name: "light", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
    { name: "dark", use: { ...devices["Desktop Chrome"], colorScheme: "dark" } },
  ],
  webServer: {
    command: `pnpm --filter @kui/web start --port ${String(port)}`,
    url: `http://localhost:${String(port)}`,
    reuseExistingServer: false,
  },
});
