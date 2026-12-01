import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "core",
          include: ["src/core/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        test: {
          name: "web",
          include: ["src/web/**/*.test.tsx"],
          environment: "happy-dom",
        },
      },
      {
        test: {
          name: "server",
          include: ["src/web/server/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        test: {
          name: "gates",
          include: ["tools/**/*.test.ts"],
          environment: "node",
          testTimeout: 300000,
          hookTimeout: 300000,
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/core/**/*.ts"],
      exclude: ["**/*.test.ts", "**/.tsbuild/**"],
      reporter: ["text", "json-summary"],
      reportsDirectory: "reports/coverage",
      thresholds: {
        "src/core/**/*.ts": {
          branches: 100,
          functions: 100,
          lines: 100,
          statements: 100,
        },
      },
    },
  },
});
