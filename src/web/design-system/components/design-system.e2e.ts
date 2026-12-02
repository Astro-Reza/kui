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

test("the runtime canvas scale is 67 percent of the Figma sizes", async ({ page }) => {
  const scale = await page.evaluate(() =>
    Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale-canvas")),
  );
  expect(scale).toBeCloseTo(0.67, 5);
  const zoom = await page.evaluate(() => Number.parseFloat(getComputedStyle(document.body).zoom));
  expect(zoom).toBeCloseTo(0.67, 5);
});

test("the sidebar account profile stays snapped to the bottom of the sidebar", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-shell='user-profile']")).toBeVisible();
  const geometry = await page.evaluate(() => {
    const profile = document.querySelector("[data-shell='user-profile']");
    const sidebar = profile?.closest("aside");
    const shell = document.querySelector("[data-shell='app-shell']");
    if (
      !(profile instanceof HTMLElement) ||
      !(sidebar instanceof HTMLElement) ||
      !(shell instanceof HTMLElement)
    ) {
      return null;
    }
    const profileBox = profile.getBoundingClientRect();
    const sidebarBox = sidebar.getBoundingClientRect();
    const shellBox = shell.getBoundingClientRect();
    const canvasScale = Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--scale-canvas"),
    );
    return {
      profileBottom: profileBox.bottom,
      sidebarBottom: sidebarBox.bottom,
      shellBottom: shellBox.bottom,
      profileTop: profileBox.top,
      visualBottom: profileBox.bottom * canvasScale,
      viewportHeight: window.innerHeight,
    };
  });
  expect(geometry).not.toBeNull();
  expect(Math.abs((geometry?.sidebarBottom ?? 0) - (geometry?.profileBottom ?? 0))).toBeLessThanOrEqual(2);
  expect(Math.abs((geometry?.shellBottom ?? 0) - (geometry?.sidebarBottom ?? 0))).toBeLessThanOrEqual(2);
  expect(geometry?.visualBottom).toBeLessThanOrEqual((geometry?.viewportHeight ?? 0) + 1);
  expect(geometry?.profileTop).toBeGreaterThan(0);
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
