import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const failingImpacts = new Set(["serious", "critical"]);

test.beforeEach(async ({ page }) => {
  await page.goto("/design-system");
  await expect(page.getByRole("heading", { level: 1, name: "Design system" })).toBeVisible();
});

test("INV-D2 every token the components use resolves in the current color scheme", async ({ page }) => {
  const missing = await page.evaluate(() => {
    const used = new Set<string>();
    for (const sheet of Array.from(document.styleSheets)) {
      for (const rule of Array.from(sheet.cssRules)) {
        for (const match of rule.cssText.matchAll(/var\((--[a-z0-9-]+)/g)) {
          if (match[1] !== undefined && !match[1].startsWith("--lightningcss-")) used.add(match[1]);
        }
      }
    }
    const root = getComputedStyle(document.documentElement);
    return [...used].filter((name) => root.getPropertyValue(name).trim() === "");
  });
  expect(missing).toEqual([]);
});

test("INV-D2 the canvas follows the color scheme", async ({ page }, testInfo) => {
  const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(canvas).toBe(testInfo.project.name === "dark" ? "rgb(43, 43, 43)" : "rgb(244, 244, 244)");
});

test("INV-D3 the design system gallery has no serious or critical axe violations", async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze();
  const findings = results.violations
    .filter((violation) => failingImpacts.has(violation.impact ?? ""))
    .map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target.join(" ")),
    }));
  expect(findings).toEqual([]);
});
