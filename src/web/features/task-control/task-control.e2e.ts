import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const failingImpacts = new Set(["serious", "critical"]);

test("admin finishes a task and confirms its volunteers from the edit window @light", async ({ page }) => {
  const taskId = "t-orientation-video";
  const title = /Orientation recap video/i;
  await page.goto(`/tasks/${taskId}/control`);
  const editor = page.getByRole("region", { name: "Edit Task" });
  const dock = page.getByRole("navigation", { name: "Open tabs" });
  await expect(editor).toBeVisible();
  await expect(editor.getByLabel("Task name")).toHaveValue("Orientation recap video");
  await expect(editor.getByRole("heading", { name: "Task Volunteers" })).toBeVisible();
  await expect(editor.getByRole("button", { name: "Discard", exact: true })).toBeVisible();

  await editor.getByLabel("Status").selectOption("finished");
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(editor.getByLabel("Status")).toHaveValue("finished", { timeout: 15_000 });

  const volunteers = editor.getByRole("region", { name: "Task volunteers table" });
  await expect(volunteers.getByRole("button", { name: /^Confirm points for/ })).toHaveCount(2);
  await volunteers.getByRole("checkbox", { name: "Select all rows" }).check();
  await editor.getByRole("button", { name: "Confirm 2" }).click();
  await expect(volunteers.getByText("Confirmed", { exact: true })).toHaveCount(2, { timeout: 15_000 });

  await dock.getByRole("link", { name: title }).click();
  await expect(editor).toBeHidden();
  await dock.getByRole("link", { name: title }).click();
  await expect(editor).toBeVisible();
  await expect(dock.getByRole("link", { name: title })).toHaveAttribute("href", `/tasks/${taskId}/control`);
  await dock.getByRole("button", { name: /Close Orientation recap video/ }).click();
  await expect(dock.getByRole("link", { name: title })).toHaveCount(0);
});

test("admin opens the edit project window and saving nothing says so @light", async ({ page }) => {
  await page.goto("/projects/p-orientation/control");
  const editor = page.getByRole("region", { name: "Edit Project" });
  await expect(editor).toBeVisible();
  await expect(editor.getByRole("heading", { name: "Project Volunteers" })).toBeVisible();
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(editor.getByRole("status")).toContainText("There are no changes to save.");
});

test("INV-D3 the edit task window has no serious or critical axe violations", async ({ page }) => {
  await page.goto("/tasks/t-buddy/control");
  await expect(page.getByRole("heading", { name: "Task Volunteers" })).toBeVisible();
  const results = await new AxeBuilder({ page }).include('[aria-label="Edit Task"]').analyze();
  expect(results.violations.filter((v) => failingImpacts.has(v.impact ?? ""))).toEqual([]);
});
