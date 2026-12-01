import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const failingImpacts = new Set(["serious", "critical"]);

test.beforeEach(async ({ page }) => {
  await page.goto("/projects");
  await expect(page.getByRole("region", { name: "Projects" })).toBeVisible();
});

test("the admin projects page shows stats, recently opened and the project list", async ({ page }) => {
  const stats = page.getByRole("region", { name: "Project stats" });
  await expect(stats.getByText("In-Progress")).toBeVisible();
  await expect(page.getByRole("region", { name: "Recently opened" }).getByRole("link")).toHaveCount(3);
  await expect(page.getByRole("region", { name: "Projects" }).getByRole("listitem")).toHaveCount(12);
});

test("searching filters the list and Clear search restores it", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search projects" });
  await search.fill("expo");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/projects\?q=expo$/);
  const list = page.getByRole("region", { name: "Projects" });
  await expect(list.getByRole("listitem")).toHaveCount(1);

  await search.fill("nothing like this");
  await search.press("Enter");
  await expect(list.getByText("No projects match “nothing like this”")).toBeVisible();
  await list.getByRole("button", { name: "Clear search" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(12);
  await expect(search).toHaveValue("");
});

test("the projects page has no serious or critical axe violations", async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze();
  const findings = results.violations
    .filter((violation) => failingImpacts.has(violation.impact ?? ""))
    .map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target.join(" ")),
    }));
  expect(findings).toEqual([]);
});
