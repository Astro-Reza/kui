import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const failingImpacts = new Set(["serious", "critical"]);

const panels = [
  "Key figures",
  "Average points per volunteer, weekly",
  "Top volunteers",
  "Volunteers by division",
  "Tasks by status",
  "Active projects",
  "Top performer by division",
];

test.beforeEach(async ({ page }) => {
  await page.goto("/analytics");
  await expect(page.locator("[aria-busy=true]")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Analytics" })).toBeVisible();
});

test("every analytics panel renders for the seeded data", async ({ page }) => {
  for (const name of panels) {
    await expect(page.getByRole("region", { name })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Export report" })).toBeDisabled();
});

test("switching the period reloads the page for that period", async ({ page }) => {
  await page.getByText("Year", { exact: true }).click();
  await expect(page).toHaveURL(/period=year/);
  await expect(page.locator("[aria-busy=true]")).toHaveCount(0);
  await expect(page.getByText(/^This year, /)).toBeVisible();
  await expect(page.getByRole("radio", { name: "Year" })).toBeChecked();
});

test("INV-D3 the analytics page has no serious or critical axe violations", async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze();
  const findings = results.violations
    .filter((violation) => failingImpacts.has(violation.impact ?? ""))
    .map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target.join(" ")),
    }));
  expect(findings).toEqual([]);
});
