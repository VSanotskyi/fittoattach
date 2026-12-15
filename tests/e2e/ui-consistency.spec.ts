import { test, expect, type Page } from "@playwright/test";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { dictionaries } from "../../src/app/_localized/dictionaries";

async function checkControls(page: Page) {
  const violations = await page
    .locator(
      'summary:visible,button:visible,[data-slot="button"]:visible,[data-slot="input"]:visible',
    )
    .evaluateAll((controls) =>
      controls.flatMap((el) => {
        const rect = el.getBoundingClientRect();
        if (
          rect.width >= 44 &&
          rect.height >= 44 &&
          rect.left >= 0 &&
          rect.right <= innerWidth + 1 &&
          el.scrollWidth <= el.clientWidth + 1
        )
          return [];
        return [
          {
            label: el.getAttribute("aria-label") ?? el.textContent,
            width: rect.width,
            height: rect.height,
          },
        ];
      }),
    );
  expect(violations).toEqual([]);
  await expect(page.locator("svg:not(.lucide)")).toHaveCount(0);
}

for (const locale of supportedLocales) {
  test(
    "keeps touch controls and keyboard previews accessible in " + locale,
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 740 });
      const text = dictionaries[locale].photo;
      await page.goto(localePath(locale));
      const summary = page.locator("summary");
      const choose = page.getByRole("button", {
        name: text.choose,
        exact: true,
      });
      await expect(choose).toHaveAttribute("data-variant", "default");
      await summary.click();
      await expect(summary.locator("svg.lucide-globe")).toHaveCount(1);
      await expect(
        page.locator('details a[aria-current="page"] svg.lucide-check'),
      ).toHaveCount(1);
      await checkControls(page);
      await summary.press("Escape");
      await page
        .locator("input[type=file]")
        .setInputFiles("tests/fixtures/synthetic.bmp");
      await expect(page.locator("a[download]")).toBeVisible();
      await expect(choose).toHaveAttribute("data-variant", "secondary");
      await expect(page.locator("a[download]")).toHaveAttribute(
        "data-variant",
        "default",
      );
      await checkControls(page);
      const before = page.getByRole("button", {
        name: text.openPreview.replace("{photo}", text.before),
      });
      await before.press("Enter");
      const dialog = page.getByRole("dialog", { name: text.before });
      await expect(dialog).toHaveAttribute("data-slot", "dialog-content");
      const close = dialog.getByRole("button", { name: text.closePreview });
      await expect(close).toBeFocused();
      await close.press("Tab");
      await expect(close).toBeFocused();
      await close.press("Escape");
      await expect(before).toBeFocused();
      await page
        .locator("input[type=file]")
        .setInputFiles([
          "tests/fixtures/synthetic.bmp",
          "tests/fixtures/synthetic.bmp",
        ]);
      await expect(page.locator("a[download]")).toHaveCount(2);
      await checkControls(page);
      await page.goto(localePath(locale, "pdf"));
      await checkControls(page);
      await page.goto(localePath(locale, "faq"));
      await checkControls(page);
    },
  );
}
