import { expect, test } from "@playwright/test";

test("admin finishes and confirms enrollments from the control panel @light", async ({ page }) => {
  const taskId = "t-orientation-video";
  const title = /Orientation recap video/i;
  await page.goto(`/tasks/${taskId}/control`);
  await expect(page.locator("article[aria-label^='Task control']")).toBeVisible();
  await page.getByRole("button", { name: "Move to Finished" }).click();
  await expect(page.getByRole("heading", { name: "Confirm points" })).toBeVisible();

  const confirm = page.getByRole("button", { name: "Confirm" });
  await expect(confirm).toHaveCount(2);
  await confirm.nth(0).click();
  await confirm.nth(0).click();
  await expect(page.getByText("Every enrollment on this task has been reviewed.")).toBeVisible({
    timeout: 15_000,
  });

  const dock = page.getByRole("navigation", { name: "Open tabs" });
  await expect(dock.getByRole("link", { name: title })).toHaveAttribute("href", `/tasks/${taskId}/control`);
  await dock.getByRole("button", { name: /Close Orientation recap video/ }).click();
  await expect(dock.getByRole("link", { name: title })).toHaveCount(0);
});
