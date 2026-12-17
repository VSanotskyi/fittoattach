import { createRequire } from "node:module";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import {
  defaultLocale,
  destinations,
  localePath,
  supportedLocales,
} from "../../src/app/_localized/locales";
import { socialCard } from "../../src/app/_localized/metadata";
import { siteSeo } from "../../src/app/_localized/seo";

test.beforeAll(() => {
  const require = createRequire(join(process.cwd(), "package.json"));
  const { loadEnvConfig } = createRequire(require.resolve("next/package.json"))(
    "@next/env",
  ) as { loadEnvConfig: (dir: string, dev: boolean) => void };
  loadEnvConfig(process.cwd(), false);
});

test("sitemap, crawlable HTML and local help anchors agree across all languages", async ({
  page,
}) => {
  const { origin, indexable } = siteSeo();
  if (process.env.SITE_INDEXABLE === "true") {
    expect(indexable, "The release check needs a valid SITE_URL").toBe(true);
  }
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
        const texts = (selector: string) =>
          Array.from(doc.querySelectorAll(selector), (node) =>
            (node.textContent ?? "").trim(),
          );
        pages.push({
          manifests: Array.from(
            doc.head.querySelectorAll('link[rel="manifest"]'),
            (link) => link.getAttribute("href"),
          ),
          theme: doc.head.querySelector<HTMLMetaElement>(
            'meta[name="theme-color"]',
          )?.content,
          appName: doc.head.querySelector<HTMLMetaElement>(
            'meta[name="application-name"]',
          )?.content,
          appleTitle: doc.head.querySelector<HTMLMetaElement>(
            'meta[name="apple-mobile-web-app-title"]',
          )?.content,
          appleIcon: doc.head
            .querySelector('link[rel="apple-touch-icon"][sizes="180x180"]')
            ?.getAttribute("href"),
          skip: texts('body > a:first-of-type[href="#main-content"]'),
          mainCount: doc.querySelectorAll('main#main-content[tabindex="-1"]')
            .length,
          footers: texts("footer"),
          steps: texts("main section[data-guide] ol li"),
          pdfExamples: texts("main [data-guide] [data-pdf-example]"),
          mainLinks: Array.from(doc.querySelectorAll("main a[href]"), (link) =>
            link.getAttribute("href"),
          ),
          related: Array.from(
            doc.querySelectorAll("main section[data-related] ul a"),
            (a) => a.getAttribute("href"),
          ),
          questions: texts("main section[data-question] h3"),
          answers: texts("main section[data-question] p"),
          path,
          lang: doc.documentElement.lang,
          titles: Array.from(
            doc.querySelectorAll("title"),
            (node) => node.textContent,
          ),
          headings: Array.from(
            doc.querySelectorAll("h1"),
            (node) => node.textContent,
          ),
          descriptions: Array.from(
            doc.querySelectorAll<HTMLMetaElement>('meta[name="description"]'),
            (node) => node.content,
          ),
          structuredData: texts('script[type="application/ld+json"]').map(
            (json) => JSON.parse(json),
          ),
          ogLocales: Array.from(
            doc.querySelectorAll<HTMLMetaElement>(
              'meta[property="og:locale"],meta[property="og:locale:alternate"]',
            ),
            (meta) => [meta.getAttribute("property"), meta.content],
          ),
          socialUrl: doc.querySelector<HTMLMetaElement>(
            'meta[property="og:url"]',
          )?.content,
          help: doc
            .querySelector('main a[href*="/faq/#"]')
            ?.getAttribute("href"),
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
  const pdfTools = [
    "ocr",
    "pdf",
    "images-to-pdf",
    "merge-pdf",
    "organize-pdf",
    "split-pdf",
    "sign-pdf",
    "compress-pdf",
  ] as const;
  const pdfTasks = new Set<string>(pdfTools);
  const examples = new Set<string>();
  const targets = new Map(pages.map((item) => [item.path, item.ids]));
  for (const [i, { path, locale, task }] of routes.entries()) {
    const item = pages[i];
    const card = socialCard(locale, task);
    if (!task) {
      for (const tool of pdfTools) {
        const target = localePath(locale, tool);
        expect(
          item.mainLinks.filter((href) => href === target),
          path + " to " + target,
        ).toEqual([target]);
      }
    }
    if (
      task &&
      ["pdf", "images-to-pdf", "compress-pdf", "organize-pdf"].includes(task)
    ) {
      expect(item.pdfExamples, path).toEqual([expect.stringMatching(/\S/)]);
      const [example] = item.pdfExamples;
      expect(examples.has(example), path).toBe(false);
      examples.add(example);
    } else {
      expect(item.pdfExamples, path).toEqual([]);
    }
    expect(item.manifests, path).toEqual([
      "/app-assets/" + locale + ".webmanifest",
    ]);
    expect(item.theme, path).toBe("#006c5d");
    expect(item.appName, path).toBe("Fit to Attach");
    expect(item.appleTitle, path).toBe(item.appName);
    expect(item.appleIcon, path).toBe("/app-assets/icon-180.png");
    expect(item.titles, path).toEqual([card.title]);
    expect(item.headings, path).toEqual([card.heading]);
    expect(item.descriptions, path).toEqual([card.description]);
    expect(item.socialUrl, path).toBe(origin ? origin + path : undefined);
    const locales = {
      en: "en_US",
      de: "de_DE",
      fr: "fr_FR",
      it: "it_IT",
      es: "es_ES",
      uk: "uk_UA",
    };
    expect(item.ogLocales.sort(), path).toEqual(
      supportedLocales
        .map((lang) => [
          lang === locale ? "og:locale" : "og:locale:alternate",
          locales[lang],
        ])
        .sort(),
    );
    const expectedData = [];
    if (indexable && task !== "faq") {
      if (path === "/")
        expectedData.push(
          expect.objectContaining({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": origin + "/#website",
            name: "Fit to Attach",
            alternateName: ["FitToAttach", new URL(origin!).hostname],
            url: origin + path,
          }),
        );
      expectedData.push(
        expect.objectContaining({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "@id": origin + path + "#app",
          isPartOf: { "@id": origin + "/#website" },
          image: origin + "/social/" + card.image,
          url: origin + path,
          name: item.headings[0],
          description: item.descriptions[0],
          inLanguage: locale,
          isAccessibleForFree: true,
        }),
      );
    }
    expect(item.structuredData, path).toHaveLength(expectedData.length);
    expect(item.structuredData, path).toEqual(
      expect.arrayContaining(expectedData),
    );
    expect(item.skip, path).toEqual([expect.stringMatching(/\S/)]);
    expect(item.mainCount, path).toBe(1);
    expect(item.footers, path).toHaveLength(1);
    expect(item.footers[0], path).toContain("©");
    expect(item.footers[0], path).toContain("Fit to Attach");
    if (task !== "faq") {
      expect(item.steps, path).toHaveLength(3);
      expect(item.steps, path).not.toContain("");
      expect(item.questions, path).toEqual([expect.stringMatching(/\S/)]);
      expect(item.answers, path).toEqual([expect.stringMatching(/\S/)]);
      expect(item.help, path).toBe(
        localePath(locale, "faq") + "#" + (task ?? "home"),
      );
      const allowed = destinations
        .filter(
          (other) =>
            other !== task &&
            other !== "faq" &&
            pdfTasks.has(other ?? "home") === pdfTasks.has(task ?? "home"),
        )
        .map((other) => localePath(locale, other));
      expect(item.related.length, path).toBeGreaterThanOrEqual(3);
      expect(item.related.length, path).toBeLessThanOrEqual(5);
      expect(new Set(item.related).size, path).toBe(item.related.length);
      for (const href of item.related) expect(allowed, path).toContain(href);
    }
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

for (const locale of supportedLocales) {
  test(
    "exports the correct Open Graph and Twitter images in " + locale,
    async ({ page }) => {
      const { origin } = siteSeo();
      await page.goto("/robots.txt");
      for (const task of destinations) {
        const path = localePath(locale, task);
        const asset = "/social/" + locale + "-" + (task ?? "home") + ".png";
        const result = await page.evaluate(
          async ({ path, asset }) => {
            const html = await (await fetch(path)).text();
            const doc = new DOMParser().parseFromString(html, "text/html");
            const meta = (name: string) =>
              doc.querySelector<HTMLMetaElement>(
                `meta[property="${name}"],meta[name="${name}"]`,
              )?.content;
            const response = await fetch(asset, { redirect: "error" });
            const file = await response.blob();
            const bitmap = await createImageBitmap(file);
            const size = [bitmap.width, bitmap.height];
            bitmap.close();
            return {
              size,
              type: file.type,
              heading: doc.querySelector("h1")?.textContent,
              og: meta("og:image"),
              twitter: meta("twitter:image"),
              card: meta("twitter:card"),
              alt: meta("og:image:alt"),
              twitterAlt: meta("twitter:image:alt"),
              width: meta("og:image:width"),
              height: meta("og:image:height"),
              imageType: meta("og:image:type"),
            };
          },
          { path, asset },
        );
        expect(result.size, path).toEqual([1200, 630]);
        expect(result.type, path).toBe("image/png");
        if (!origin) {
          expect(result.og, path).toBeUndefined();
          expect(result.twitter, path).toBeUndefined();
          continue;
        }
        const alt = result.heading + " | Fit to Attach";
        expect(result, path).toMatchObject({
          og: origin + asset,
          twitter: origin + asset,
          card: "summary_large_image",
          alt,
          twitterAlt: alt,
          width: "1200",
          height: "630",
          imageType: "image/png",
        });
      }
    },
  );
}
