import { expect, test } from "@playwright/test";

const { E2E_ADMIN_EMAIL: EMAIL, E2E_ADMIN_PASSWORD: PASSWORD } = process.env;

test("unauthenticated visitors are redirected away from /admin", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("wrong credentials show one generic error", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("nobody@example.test");
  await page.getByLabel("Password").fill("not-a-real-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toHaveText("Invalid email or password");
});

test("admin signs in, sees the dashboard, and signs out", async ({ page }) => {
  test.skip(!EMAIL || !PASSWORD, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD");
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EMAIL!);
  await page.getByLabel("Password").fill(PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Cafe dashboard" })).toBeVisible();
  await page.getByRole("tab", { name: "Menu" }).click();
  await expect(page.getByText("House Espresso")).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete" }).first()).toBeVisible(); // ADMIN role only
  await page.getByRole("tab", { name: "Reservations" }).click();
  await expect(page.getByLabel("Date")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/); // session really ended
});
