import { test, expect } from "@playwright/test";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";

for (const locale of supportedLocales) {
  test(
    "FAQ topic navigation on desktop and mobile in " + locale,
    async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto(localePath(locale, "faq"));
      const nav = page.locator("main nav");
      const link = nav.locator('a[href="#compress-pdf"]');
      const active = nav.locator('a[aria-current="location"]');
      await expect(nav.getByRole("link")).toHaveCount(14);
      const first = await page.locator("main section").first().boundingBox();
      expect((await nav.boundingBox())!.x).toBeGreaterThanOrEqual(
        first!.x + first!.width,
      );
      await link.click();
      await expect(page).toHaveURL(/#compress-pdf$/);
      await expect(active).toHaveAttribute("href", "#compress-pdf");
      await expect(nav).toBeInViewport();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(active).toHaveAttribute("href", "#webp");
      await expect(active).toBeInViewport();
      await page.setViewportSize({ width: 320, height: 640 });
      await page.evaluate(() => window.scrollTo(0, 0));
      const toggle = nav.getByRole("button");
      await expect(link).toBeHidden();
      await toggle.click();
      await page.keyboard.press("Escape");
      await expect(toggle).toBeFocused();
      await expect(link).toBeHidden();
      await toggle.click();
      await nav.locator('a[href="#heic"]').click();
      await expect(page.locator("#heic h2")).toBeInViewport();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
    },
  );
}
test("FAQ links remain available without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 720 },
  });
  try {
    await page.goto("/faq/");
    const link = page.locator('main nav a[href="#pdf"]');
    await expect(link).toBeVisible();
    await link.click();
    await expect(page.locator("#pdf h2")).toBeInViewport();
  } finally {
    await page.close();
  }
});
