import { expect, test } from "@playwright/test";

const SAMPLE = "http://localhost:3100";

test.describe("admin dashboard without a database", () => {
  test("login page explains the dashboard isn't connected and hides the public chrome", async ({ page }) => {
    await page.goto(`${SAMPLE}/admin/login`);
    await expect(page.getByRole("heading", { name: "Club dashboard" })).toBeVisible();
    await expect(page.getByText("isn't connected to its database yet")).toBeVisible();
    await expect(page.locator(".hdr")).toBeHidden();
    await expect(page.locator(".ftr")).toBeHidden();
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(robots).toContain("noindex");
  });

  test("dashboard pages send signed-out visitors to the login page", async ({ page }) => {
    await page.goto(`${SAMPLE}/admin/players`);
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
