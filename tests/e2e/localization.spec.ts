import { expect, test } from "@playwright/test";
import { dictionaries } from "../../src/app/_localized/dictionaries";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";

test("switches languages from an accessible narrow header", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/uk/");
  const header = page.getByRole("banner");
  const switcher = header.locator("summary");
  const french = header.getByRole("link", { name: "Français" });
  await expect(switcher).toHaveText("Українська");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/brand.svg",
  );
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);

  await switcher.focus();
  await page.keyboard.press("Enter");
  await expect(french).toBeVisible();
  await expect(
    header.getByRole("link", { name: "Українська" }),
  ).toHaveAttribute("aria-current", "page");
  await french.focus();
  await page.keyboard.press("Escape");
  await expect(french).toBeHidden();
  await expect(switcher).toBeFocused();

  await switcher.click();
  await page
    .getByRole("heading", { level: 1 })
    .click({ position: { x: 6, y: 8 } });
  await expect(french).toBeHidden();
  await switcher.click();
  await french.click();
  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(switcher).toHaveText("Français");
});

test.describe("mobile language suggestion", () => {
  test.use({ locale: "uk-UA", viewport: { width: 320, height: 740 } });

  test("keeps the photo picker in place while the app loads", async ({
    page,
  }) => {
    const bundles = Promise.withResolvers<void>();
    await page.route("**/_next/static/**/*.js", async (route) => {
      await bundles.promise;
      await route.continue();
    });
    const picker = page.getByRole("button", { name: "Choose a photo" });
    const suggestion = page.getByRole("link", {
      name: dictionaries.uk.suggestion,
    });
    const top = () =>
      picker.evaluate((button) => button.getBoundingClientRect().top);
    let initialTop;
    try {
      await page.goto("/", { waitUntil: "commit" });
      await expect(picker).toHaveCSS("min-height", "44px");
      initialTop = await top();
    } finally {
      bundles.resolve();
    }
    await page.waitForLoadState("load");
    await expect(suggestion).toBeVisible();
    expect(await top()).toBe(initialTop);
    await page.getByRole("button", { name: dictionaries.uk.dismiss }).click();
    await expect(suggestion).toBeHidden();
    await page.reload();
    await expect(suggestion).toBeHidden();
    expect(await top()).toBeLessThan(initialTop);
  });

  test("offers one matching language even when storage is blocked", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("Storage denied");
        },
      });
    });
    await page.goto("/");
    const prompt = page.locator("main a[hreflang]:visible");
    await expect(prompt).toHaveAttribute("href", "/uk/");
    await prompt.click();
    await expect(page).toHaveURL(/\/uk\/$/);
  });
});

for (const locale of supportedLocales) {
  test.describe(`browser language ${locale}`, () => {
    test.use({ locale });

    test("shows only the matching suggestion before hydration", async ({
      page,
    }) => {
      await page.route("**/_next/static/**/*.js", (route) => route.abort());
      await page.goto("/");
      const prompt = page.locator("main a[hreflang]:visible");
      if (locale === "en") {
        await expect(prompt).toHaveCount(0);
      } else {
        await expect(prompt).toHaveAttribute("href", localePath(locale));
        await expect(prompt).toHaveAccessibleName(
          dictionaries[locale].suggestion,
        );
      }
    });
  });
}

test.describe("browser locale", () => {
  test.use({ locale: "de-DE" });

  test("suggests German only at the default route without redirecting", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const suggestion = page.getByRole("link", { name: "Zu Deutsch wechseln" });
    await expect(suggestion).toBeVisible();
    await page.goto("/it/");
    await expect(page.locator("html")).toHaveAttribute("lang", "it");
    await expect(suggestion).toHaveCount(0);
  });
});

test("navigates between photos, PDF and help without an import dialog", async ({
  page,
}) => {
  await page.goto("/uk/");
  await expect(page.locator('input[accept*="pdf"]')).toHaveCount(0);
  await page.locator('header a[href="/uk/pdf/"]').click();
  await expect(page).toHaveURL(/\/uk\/pdf\/$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("input[multiple]")).toHaveCount(0);
  await page.locator('header nav > a[href="/uk/"]').click();
  await expect(page).toHaveURL(/\/uk\/$/);
  const popup = page.waitForEvent("popup");
  await page.locator('header a[href="/uk/faq/"]').click();
  const faq = await popup;
  await faq.locator('header a[href="/uk/pdf/"]').click();
  await expect(faq.locator('input[accept*="pdf"]')).toHaveCount(1);
  await page.goto("/de/#pdf");
  await expect(page).toHaveURL(/\/de\/pdf\/$/);
});
