import { test, expect } from "@playwright/test";

test.describe("Login", () => {
  test("displays login page with form fields", async ({ page }) => {
    await page.goto("/login");

    await expect(page.locator('input[type="tel"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(
      page.locator('button[type="submit"]'),
    ).toBeVisible();
  });

  test("shows validation errors on empty form submission", async ({ page }) => {
    await page.goto("/login");
    await page.locator('button[type="submit"]').click();

    await expect(page.locator("text=O número deve ter pelo menos 9 dígitos")).toBeVisible();
  });
});
