import { expect, test as setup } from "@playwright/test";
const authFile = "playwright/.auth/admin.json";
const password = "kui-dev-seed";

setup("sign in as seed admin", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Username").fill("reza");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Homepage" })).toBeVisible({ timeout: 30_000 });
  await page.context().storageState({ path: authFile });
});
