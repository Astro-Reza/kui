import { expect, test } from "@playwright/test";
import { seriousViolations } from "./axe-scan.ts";

test("INV-D3 the fixture route has no serious or critical axe violations", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});
