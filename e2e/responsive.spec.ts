import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ bypassCSP: true }); // axe injects its script; CSP itself is covered in journeys/api specs

for (const path of ["/", "/menu", "/reserve", "/admin/login"]) {
  test.describe(path, () => {
    test("has no horizontal overflow", async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
    test("has no WCAG A/AA violations", async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
    });
  });
}
