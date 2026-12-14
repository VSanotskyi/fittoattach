import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("exports the custom 404 at the root of the static site", async () => {
  const html = await readFile("out/404.html", "utf8");
  expect(html).toMatch(/<h1\b[^>]*>Page not found<\/h1>/);
});

for (const locale of ["en", "de", "es", "fr", "it", "uk"]) {
  test(`exports the ${locale} home as static HTML`, async () => {
    const path =
      locale === "en" ? "out/index.html" : `out/${locale}/index.html`;
    const html = await readFile(path, "utf8");
    expect(html).toContain(`<html lang="${locale}">`);
  });
}

for (const path of ["/missing-page", "/uk/missing-page"]) {
  test(`serves the English 404 at ${path}`, async ({ baseURL, page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    expect(response?.request().redirectedFrom()).toBeNull();
    await expect(page).toHaveURL(new URL(path, baseURL).href);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(
      page.getByRole("heading", { name: "Page not found", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Back to home" }),
    ).toHaveAttribute("href", "/");
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]'),
    ).not.toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });
}

for (const [path, lang, heading] of [
  ["/", "en", "Compress an image to 2 MB or less"],
  ["/uk/", "uk", "Стиснути фото до 2 МБ"],
]) {
  test(`serves the ${lang} home at ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(
      page.getByRole("heading", { name: heading, level: 1, exact: true }),
    ).toBeVisible();
  });
}
