import { expect, test } from "@playwright/test";

test("admin finishes a task and confirms enrollments from the control panel", async ({ page }, testInfo) => {
  const task =
    testInfo.project.name === "dark"
      ? { id: "t-expo-social", title: /Social media countdown/i }
      : { id: "t-orientation-video", title: /Orientation recap video/i };
  await page.goto(`/tasks/${task.id}/control`);
  await expect(page.locator("article[aria-label^='Task control']")).toBeVisible();

  const advance = page.getByRole("button", { name: "Move to Finished" });
  if (await advance.isVisible()) await advance.click();
  await expect(page.getByRole("heading", { name: "Confirm points" })).toBeVisible();

  const confirm = page.getByRole("button", { name: "Confirm" });
  const count = await confirm.count();
  for (let left = count; left > 0; left -= 1) {
    await confirm.first().click();
  }
  await expect(page.getByText("Every enrollment on this task has been reviewed.")).toBeVisible({
    timeout: 15_000,
  });

  const dock = page.getByRole("navigation", { name: "Open tabs" });
  await expect(dock.getByRole("link", { name: task.title })).toHaveAttribute(
    "href",
    `/tasks/${task.id}/control`,
  );
  await dock.getByRole("button", { name: new RegExp(`Close .*${task.title.source}`) }).click();
  await expect(dock.getByRole("link", { name: task.title })).toHaveCount(0);
});
