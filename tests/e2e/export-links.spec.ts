import { createRequire } from "node:module";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import {
  defaultLocale,
  destinations,
  localePath,
  supportedLocales,
} from "../../src/app/_localized/locales";
import { siteSeo } from "../../src/app/_localized/seo";

test("sitemap, crawlable HTML and local help anchors agree across all languages", async ({
  page,
}) => {
  const require = createRequire(join(process.cwd(), "package.json"));
  const { loadEnvConfig } = createRequire(require.resolve("next/package.json"))(
    "@next/env",
  ) as { loadEnvConfig: (dir: string, dev: boolean) => void };
  loadEnvConfig(process.cwd(), false);
  const { origin, indexable } = siteSeo();
  const routes = supportedLocales.flatMap((locale) =>
    destinations.map((task) => ({
      path: localePath(locale, task),
      locale,
      task,
    })),
  );
  const response = await page.goto("/robots.txt");
  expect(response?.status()).toBe(200);
  const robots = await response!.text();
  expect(robots).toMatch(/^Allow: \/$/m);
  if (indexable)
    expect(robots).toContain("Sitemap: " + origin + "/sitemap.xml");
  else expect(robots).not.toMatch(/^Sitemap:/im);

  // Parse the exported HTML before hydration. Do not execute application scripts.
  const { urls, pages } = await page.evaluate(
    async (paths) => {
      const parser = new DOMParser();
      async function read(path: string) {
        const res = await fetch(path, { redirect: "error" });
        if (!res.ok) throw new Error(path + " returned " + res.status);
        return res.text();
      }
      const xml = parser.parseFromString(
        await read("/sitemap.xml"),
        "application/xml",
      );
      if (xml.querySelector("parsererror"))
        throw new Error("Invalid sitemap XML");
      const urls = Array.from(
        xml.querySelectorAll("url > loc"),
        (node) => node.textContent,
      );
      const pages = [];
      for (const path of paths) {
        const doc = parser.parseFromString(await read(path), "text/html");
        const links = Array.from(
          doc.querySelectorAll<HTMLAnchorElement>("a[href]"),
          (a) => a.getAttribute("href")!,
        );
        pages.push({
          path,
          lang: doc.documentElement.lang,
          canonical: Array.from(
            doc.querySelectorAll('link[rel="canonical"]'),
            (el) => el.getAttribute("href"),
          ),
          alternates: Array.from(
            doc.querySelectorAll("link[hreflang]"),
            (el) => [el.getAttribute("hreflang"), el.getAttribute("href")],
          ),
          noindex: Array.from(
            doc.querySelectorAll<HTMLMetaElement>('meta[name="robots"]'),
          ).some((meta) => /noindex/i.test(meta.content)),
          ids: Array.from(doc.querySelectorAll("[id]"), (el) => el.id),
          links,
        });
      }
      return { urls, pages };
    },
    routes.map((route) => route.path),
  );
  expect(urls.sort()).toEqual(
    indexable ? routes.map(({ path }) => origin! + path).sort() : [],
  );
  const base = new URL(page.url()).origin;
  const targets = new Map(pages.map((item) => [item.path, item.ids]));
  for (const [i, { path, locale, task }] of routes.entries()) {
    const item = pages[i];
    expect(item.lang, path).toBe(locale);
    expect(item.noindex, path).toBe(!indexable);
    expect(item.canonical, path).toEqual(origin ? [origin + path] : []);
    const expected = origin
      ? [
          ...supportedLocales.map((lang) => [
            lang,
            origin + localePath(lang, task),
          ]),
          ["x-default", origin + localePath(defaultLocale, task)],
        ]
      : [];
    expect(item.alternates.sort(), path).toEqual(expected.sort());
    for (const href of item.links) {
      const link = new URL(href, base + path);
      if (link.origin !== base && link.origin !== origin) continue;
      const ids = targets.get(link.pathname);
      const context = path + " → " + href;
      expect(ids, context).toBeDefined();
      if (link.hash)
        expect(ids, context).toContain(decodeURIComponent(link.hash.slice(1)));
    }
  }
});
