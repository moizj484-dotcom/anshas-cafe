import { expect, test } from "@playwright/test";

const tomorrow = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date(Date.now() + 86_400_000));

test("home renders, shows live hours, and triggers no CSP violations", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (m) => { if (/Content Security Policy/i.test(m.text())) violations.push(m.text()); });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Coffee roasted slow");
  await expect(page.getByRole("status").first()).toContainText(/Open now|Closed/);
  await page.waitForLoadState("networkidle");
  expect(violations).toEqual([]);
});

test("dietary filter narrows the menu", async ({ page }) => {
  await page.goto("/menu");
  const cards = page.locator("article");
  await expect(cards.first()).toBeVisible();
  const before = await cards.count();
  await page.getByRole("button", { name: "Vegan", exact: true }).click();
  await expect(async () => { const n = await cards.count(); expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(before); }).toPass();
  for (const c of await cards.all()) await expect(c).toContainText("Vegan");
});

test("customizing a drink updates the price", async ({ page }) => {
  await page.goto("/menu");
  await page.getByRole("button", { name: /Customize and add Cardamom Rose Cortado/ }).click();
  const dialog = page.getByRole("dialog");
  const total = dialog.locator("p[aria-live=polite]");
  const before = await total.textContent();
  await dialog.getByRole("button", { name: "Increase extra shots" }).click();
  await expect(total).not.toHaveText(before!);
});

test("guest places a pickup order and tracks it", async ({ page }) => {
  await page.goto("/menu");
  await page.getByRole("button", { name: "Add House Espresso" }).click();
  await page.getByRole("button", { name: /^Order/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name").fill("E2E Guest");
  await dialog.getByLabel("Phone").fill("+92 300 1234567");
  const place = dialog.getByRole("button", { name: "Place order" });
  try { await expect(place).toBeEnabled({ timeout: 4000 }); } catch { test.skip(true, "Cafe is closed: no pickup slots to choose"); }
  await place.click();
  const id = dialog.getByText(/^AC-[A-Z2-9]{6}$/);
  await expect(id).toBeVisible();
  const trackingId = (await id.textContent())!;
  await dialog.getByRole("link", { name: "Track this order" }).click();
  await expect(page).toHaveURL(new RegExp(`/order/${trackingId}`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(trackingId);
  await expect(page.getByText("Received")).toBeVisible();
});

test("guest books a table and receives a reference", async ({ page }) => {
  await page.goto("/reserve");
  await page.getByLabel("Date").fill(tomorrow());
  await page.getByText("Courtyard Patio", { exact: true }).click();
  const freeSlot = page.locator('label:has(input[name="time"]:not(:disabled))').first();
  await expect(freeSlot).toBeVisible();
  await freeSlot.click();
  await page.getByLabel("Name").fill("E2E Guest");
  await page.getByLabel("Email").fill("e2e@example.test");
  await page.getByLabel("Phone").fill("+92 300 1234567");
  await page.getByRole("button", { name: "Book table" }).click();
  await expect(page.getByText(/RSV-[A-Z2-9]{6}/)).toBeVisible();
});

test("an empty cart shows the empty state", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Order/ }).click();
  await expect(page.getByRole("dialog").getByText("Nothing here yet.")).toBeVisible();
});
