import { test } from "vitest";
import { eslint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

const spec = "tools/gates/probe.e2e.ts";

const body = (step: string): string =>
  [
    'import { expect, test } from "@playwright/test";',
    "",
    'test("probe", async ({ page }) => {',
    '  await page.goto("/");',
    `  ${step}`,
    '  await expect(page).toHaveTitle("KUI Volunteer Tracker");',
    "});",
    "",
  ].join("\n");

test("no-wait-for-timeout fails on page.waitForTimeout(500)", () => {
  proveGate({
    id: "no-wait-for-timeout",
    clean: { [spec]: body('await page.getByRole("heading").waitFor();') },
    violations: [{ [spec]: body("await page.waitForTimeout(500);") }],
    commands: [eslint(spec)],
    marker: "playwright/no-wait-for-timeout",
  });
});
