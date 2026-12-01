import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const failingImpacts = new Set(["serious", "critical"]);

const panels = [
  "Top performing volunteer",
  "On-going projects",
  "Projects",
  "Upcoming tasks",
  "Media & Design tasks",
  "Administration tasks",
];

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Homepage" })).toBeAttached();
});

test("the admin homepage shows every panel inside the admin shell", async ({ page }) => {
  for (const name of panels) {
    await expect(page.getByRole("region", { name, exact: true })).toHaveAttribute("data-state", "content");
  }
  await expect(page.getByRole("link", { name: "Homepage" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByText("Wednesday, 8 December 2027")).toBeVisible();
});

test("project cards open the project on the projects page", async ({ page }) => {
  const card = page.getByRole("region", { name: "Projects", exact: true }).getByRole("link").first();
  await expect(card).toHaveAttribute("href", /^\/projects\?open=/);
});

test("the admin homepage has no serious or critical axe violations", async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze();
  const findings = results.violations
    .filter((violation) => failingImpacts.has(violation.impact ?? ""))
    .map((violation) => violation.id);
  expect(findings).toEqual([]);
});
