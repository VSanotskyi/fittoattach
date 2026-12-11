import { createRequire } from "node:module";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { localizedMetadata } from "../../src/app/_localized/metadata";

test.use({ javaScriptEnabled: false });

test.beforeAll(() => {
  // Match the environment files loaded by the production build.
  const require = createRequire(join(process.cwd(), "package.json"));
  const nextRequire = createRequire(require.resolve("next/package.json"));
  const { loadEnvConfig } = nextRequire("@next/env") as {
    loadEnvConfig: (dir: string, dev: boolean) => void;
  };
  loadEnvConfig(process.cwd(), false);
});

for (const locale of supportedLocales) {
  test(`exports localized SEO metadata for ${locale}`, async ({ page }) => {
    const metadata = localizedMetadata(locale);
    const response = await page.goto(localePath(locale));
    expect(response?.status()).toBe(200);

    await expect(page).toHaveTitle(String(metadata.title));
    await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
      "content",
      metadata.description!,
    );

    const canonical = page.locator('head link[rel="canonical"]');
    const alternates = page.locator('head link[rel="alternate"][hreflang]');
    if (metadata.alternates) {
      await expect(canonical).toHaveAttribute(
        "href",
        String(metadata.alternates.canonical),
      );
      const languages = Object.entries(metadata.alternates.languages!);
      await expect(alternates).toHaveCount(languages.length);
      for (const [lang, href] of languages) {
        await expect(
          page.locator(`head link[rel="alternate"][hreflang="${lang}"]`),
        ).toHaveAttribute("href", String(href));
      }
    } else {
      await expect(canonical).toHaveCount(0);
      await expect(alternates).toHaveCount(0);
    }

    const robots = page.locator('head meta[name="robots"]');
    if (metadata.robots) {
      await expect(robots).toHaveAttribute("content", "noindex, follow");
    } else {
      await expect(robots).toHaveCount(0);
    }
  });
}
