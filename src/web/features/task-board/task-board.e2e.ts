import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const failingImpacts = new Set(["serious", "critical"]);

test.beforeEach(async ({ page }) => {
  await page.goto("/tasks");
  await expect(page.getByRole("region", { name: "Backlog" })).toBeVisible();
});

test("the kanban shows the four admin columns with their tasks", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "Backlog",
    "Preparation",
    "In-Progress",
    "Finished",
  ]);
  const backlog = page.getByRole("region", { name: "Backlog" });
  await expect(backlog.getByRole("link", { name: /Campus tour guides/ })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Finished" }).getByRole("link", { name: /Welcome kit design/ }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Kanban Board" })).toHaveAttribute("aria-current", "page");
});

test("search filters every column and Clear search restores it", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search tasks" });
  await search.fill("Campus tour");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/tasks\?q=Campus(\+|%20)tour$/);
  const backlog = page.getByRole("region", { name: "Backlog" });
  await expect(backlog.getByRole("listitem")).toHaveCount(1);
  const preparation = page.getByRole("region", { name: "Preparation" });
  await expect(preparation.getByText("No tasks match “Campus tour”")).toBeVisible();
  await preparation.getByRole("button", { name: "Clear search" }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(preparation.getByRole("listitem")).not.toHaveCount(0);
});

test("the kanban has no serious or critical axe violations", async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze();
  const findings = results.violations
    .filter((violation) => failingImpacts.has(violation.impact ?? ""))
    .map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target.join(" ")),
    }));
  expect(findings).toEqual([]);
});
