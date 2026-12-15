import { expect, test } from "@playwright/test";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { themeKey, themeLabels } from "../../src/app/_localized/theme";

for (const locale of supportedLocales) {
  test(`${locale} theme follows the device until explicitly overridden`, async ({
    page,
  }) => {
    const t = themeLabels[locale];
    const html = page.locator("html");
    const picker = page.getByRole("combobox", { name: t.label, exact: true });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(localePath(locale));
    await expect(html).toHaveCSS("color-scheme", "dark");
    const darkBackground = await page
      .locator("body")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    await picker.press("Enter");
    await page.getByRole("option", { name: t.light, exact: true }).click();
    await expect(html).toHaveCSS("color-scheme", "light");
    await expect(page.locator("body")).not.toHaveCSS(
      "background-color",
      darkBackground,
    );
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(localePath(locale, "faq"));
    await expect(html).toHaveCSS("color-scheme", "light");
    await picker.click();
    await expect(
      page.getByRole("option", { name: t.dark, exact: true }),
    ).toBeInViewport({ ratio: 1 });
    await page.getByRole("option", { name: t.system, exact: true }).click();
    await expect(html).toHaveCSS("color-scheme", "dark");
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      darkBackground,
    );
    await page.emulateMedia({ colorScheme: "light" });
    await expect(html).toHaveCSS("color-scheme", "light");
    expect(
      await html.evaluate((el) => el.scrollWidth <= window.innerWidth),
    ).toBe(true);
    expect(
      await page.evaluate((key) => localStorage.getItem(key), themeKey),
    ).toBeNull();
  });
}

test("saved theme applies before hydration, including missing pages", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(
    (key) => localStorage.setItem(key, "dark"),
    themeKey,
  );
  await page.route(/\.js(\?|$)/, (route) => route.abort());
  for (const url of ["/compress-pdf/", "/does-not-exist/"]) {
    await page.goto(url);
    await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  }
});

test("theme remains usable when storage is blocked", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage denied");
      },
    }),
  );
  await page.goto("/");
  await page.getByRole("combobox", { name: "Theme" }).click();
  await page.getByRole("option", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("syncing the theme between tabs preserves the processed photo", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles("tests/fixtures/synthetic.bmp");
  const download = page.locator("a[download]").first();
  await expect(download).toBeVisible();
  const url = await download.getAttribute("href");
  const tab = await context.newPage();
  await tab.goto("/pdf/");
  await tab.getByRole("combobox", { name: "Theme" }).click();
  await tab.getByRole("option", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(download).toHaveAttribute("href", url!);
  await tab.reload();
  await expect(tab.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("dark mode preserves the crop surface and exported image bytes", async ({
  page,
}) => {
  async function processPhoto() {
    await page
      .locator("input[type=file]")
      .setInputFiles("tests/fixtures/synthetic.bmp");
    const link = page.locator("a[download]");
    await expect(link).toBeVisible();
    return link.evaluate(async (el) => {
      const bytes = await (
        await fetch((el as HTMLAnchorElement).href)
      ).arrayBuffer();
      return Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      );
    });
  }
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const light = await processPhoto();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  expect(await processPhoto()).toEqual(light);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  const area = page.getByRole("group", { name: "Crop area" });
  await expect(area).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(area.locator("[data-corner]")).toHaveCount(4);
});
