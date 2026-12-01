import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const failingImpacts = new Set(["serious", "critical"]);

test("each category tab shows stats, recently opened and its own task list", async ({ page }) => {
  await page.goto("/tasks/general");
  await expect(page.getByRole("link", { name: "General Task" })).toHaveAttribute("aria-current", "page");
  const stats = page.getByRole("region", { name: "Task stats" });
  for (const label of ["Task", "Finished", "In-Progress", "On Hold", "Cancelled"]) {
    await expect(stats.getByText(label, { exact: true })).toBeVisible();
  }
  const list = page.getByRole("region", { name: "Task" });
  await expect(list.getByRole("link", { name: /Campus tour guides/ })).toBeVisible();
  await expect(list.getByText("Administration", { exact: true })).toHaveCount(0);

  await page.getByRole("link", { name: "Administration" }).click();
  await expect(page).toHaveURL(/\/tasks\/administration$/);
  await expect(
    page.getByRole("region", { name: "Task" }).getByRole("link", { name: /Visa document checklist/ }),
  ).toBeVisible();
});

test("searching a category with no match offers Clear search", async ({ page }) => {
  await page.goto("/tasks/media-design?q=nothing%20like%20this");
  const list = page.getByRole("region", { name: "Task" });
  await expect(list.getByText("No tasks match “nothing like this”")).toBeVisible();
  await list.getByRole("button", { name: "Clear search" }).click();
  await expect(page).toHaveURL(/\/tasks\/media-design$/);
  await expect(list.getByRole("listitem")).not.toHaveCount(0);
});

test("opening a task lists it under Recently opened", async ({ page }) => {
  await page.goto("/tasks/administration");
  const link = page.getByRole("region", { name: "Task" }).getByRole("link", { name: /MC script/ });
  const recorded = page.waitForResponse((response) => response.request().method() === "POST");
  await link.click();
  await expect(page).toHaveURL(/\/tasks\?open=/);
  await recorded;
  await page.goto("/tasks/administration");
  await expect(
    page.getByRole("region", { name: "Recently opened" }).getByRole("link", { name: /MC script/ }),
  ).toBeVisible();
});

test("an admin creates a task from the dialog and it joins its category", async ({ page }, info) => {
  const title = `Certificate data check ${info.project.name}`;
  await page.goto("/tasks/media-design");
  await page.getByRole("button", { name: "Create", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Create task" });
  await expect(dialog.getByRole("radio", { name: "Media & Design" })).toBeChecked();
  await dialog.getByLabel("Due date").fill("2027-12-15");
  await dialog.getByLabel("Points").fill("25");
  await dialog.getByLabel("Spots").fill("2");
  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(dialog.getByText("Enter a task title.")).toBeVisible();
  await dialog.getByLabel("Task title").fill(title);
  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("region", { name: "Task" }).getByRole("link", { name: new RegExp(title) }),
  ).toBeVisible();
});

test("the category tabs have no serious or critical axe violations", async ({ page }) => {
  for (const path of ["/tasks/general", "/tasks/media-design", "/tasks/administration"]) {
    await page.goto(path);
    await expect(page.getByRole("region", { name: "Task stats" })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    const findings = results.violations
      .filter((violation) => failingImpacts.has(violation.impact ?? ""))
      .map((violation) => ({
        id: violation.id,
        targets: violation.nodes.map((node) => node.target.join(" ")),
      }));
    expect(findings).toEqual([]);
  }
});
