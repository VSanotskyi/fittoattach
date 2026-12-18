import { watermarkCopy } from "../../src/app/_localized/watermark-copy";
import { imagesCopy } from "../../src/app/_localized/images-copy";
import { formatSize } from "../../src/app/_localized/format-size";
import { navigationCopy } from "../../src/app/_localized/navigation-copy";
import { mergeGuide } from "../../src/app/_localized/merge-guide";
import { resizeCopy } from "../../src/app/_localized/resize-copy";
import { createRequire } from "node:module";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import {
  defaultLocale,
  destinations,
  localePath,
  supportedLocales,
  tools,
} from "../../src/app/_localized/locales";
import { cropLabels } from "../../src/app/_localized/crop-labels";
import { toolCopy } from "../../src/app/_localized/tool-copy";
import { dictionaries } from "../../src/app/_localized/dictionaries";
import { localizedMetadata } from "../../src/app/_localized/metadata";
import { siteSeo } from "../../src/app/_localized/seo";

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
    await expect(page.locator("main figure, main details")).toHaveCount(0);
    await expect(
      page.locator(`main ul a[href="${localePath(locale, "resize-image")}"]`),
    ).toHaveText(resizeCopy[locale].title);

    for (const task of ["kb100", "kb200", "compress", "mb1"] as const)
      await expect(
        page.locator(`main ul a[href="${localePath(locale, task)}"]`),
      ).toBeVisible();
    await expect(page.locator("main h1 + p")).toContainText("Fit to Attach");
    await expect(page.locator("main [data-related] a")).toHaveCount(5);
    const formats = page.locator("main [data-conversions]");
    await expect(formats.getByRole("heading", { level: 2 })).toBeVisible();
    await expect(formats.getByRole("link")).toHaveCount(5);
    const pdf = page.locator("main [data-pdf-tools]");
    await expect(pdf.getByRole("heading", { level: 2 })).toContainText("PDF");
    await expect(pdf.getByRole("link")).toHaveCount(6);
    for (const task of [
      "organize-pdf",
      "compress-pdf",
      "merge-pdf",
      "split-pdf",
      "sign-pdf",
      "ocr",
    ] as const) {
      const link = pdf.locator(`a[href="${localePath(locale, task)}"]`);
      await expect(link).toBeVisible();
      await expect(link).toContainText(/\S/);
    }
    await expect(
      formats.getByRole("link", {
        name: imagesCopy[locale].title,
        exact: true,
      }),
    ).toHaveAttribute("href", localePath(locale, "images-to-pdf"));
    for (const task of ["heic", "png", "webp", "pdf"] as const) {
      const name =
        task === "pdf"
          ? navigationCopy[locale].pdfHeading
          : toolCopy[locale][task].heading;
      await expect(
        formats.getByRole("link", { name, exact: true }),
      ).toHaveAttribute("href", localePath(locale, task));
    }
    expect(metadata.description).toContain(
      "2 " + dictionaries[locale].photo.megabytes,
    );
    expect(metadata.description).toContain(
      new Intl.NumberFormat(locale).format(1.9),
    );
    const { guide, photo } = dictionaries[locale];
    await expect(
      page.getByRole("combobox", { name: photo.sizeLimit }),
    ).toHaveText("2 " + photo.megabytes);
    await expect(
      page.getByRole("button", { name: photo.strictLimit }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: guide.heading }),
    ).toBeVisible();
    await expect(page.locator("main ol li")).toHaveText(guide.steps);

    await expect(
      page.locator(`main a[href="${localePath(locale, "faq")}#home"]`),
    ).toBeVisible();

    await expect(page).toHaveTitle(String(metadata.title));
    await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
      "content",
      metadata.description!,
    );

    const { origin, indexable } = siteSeo();
    const url = origin && origin + localePath(locale);
    const property = (key: string) =>
      page.locator(`head meta[property="og:${key}"]`);
    await expect(property("site_name")).toHaveAttribute(
      "content",
      "Fit to Attach",
    );
    await expect(property("title")).toHaveAttribute(
      "content",
      dictionaries[locale].title,
    );
    await expect(property("description")).toHaveAttribute(
      "content",
      dictionaries[locale].description,
    );
    if (url) {
      await expect(property("url")).toHaveAttribute("content", url);
    } else {
      await expect(property("url")).toHaveCount(0);
    }

    await expect(
      page.locator('script[type="application/ld+json"]'),
    ).toHaveCount(indexable ? (locale === defaultLocale ? 2 : 1) : 0);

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

for (const locale of supportedLocales) {
  for (const task of tools) {
    test(`exports the ${task} workflow in ${locale} without JavaScript`, async ({
      page,
    }) => {
      const path = localePath(locale, task);
      const { origin, indexable } = siteSeo();
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      const example = page.locator("main figure");
      await expect(page.locator("main details, main dl")).toHaveCount(0);
      if (task === "kb200" || task === "compress") {
        await expect(example).toHaveCount(1);
        await expect(example).toContainText(formatSize(10_498_543, locale));
        await expect(example).toContainText("1600 × 2400 px");
        const strict = task === "kb200";
        if (locale === "en") {
          const limit = strict ? 200 : 500;
          await expect(page.locator("main h1")).toHaveText(
            `Compress an image to ${limit} KB`,
          );
          await expect(page.locator("main h1 + p")).toContainText(
            strict ? /JPEG.*JPG/ : /20.*500\u00a0KB/,
          );
          await expect(
            page.locator('meta[name="description"]'),
          ).toHaveAttribute(
            "content",
            strict ? /200 KB.*JPG.*pixel dimensions/ : /JPG.*PNG.*500 KB.*20/,
          );
          await expect(page.locator("[data-guide] h2")).toContainText(
            strict ? /200\u00a0KB/ : /500\u00a0KB/,
          );
          if (!strict)
            await expect(page.locator("[data-question] p")).toContainText(
              /JPEG.*490\u00a0KB/,
            );
        }
        await expect(example).toContainText(
          formatSize(strict ? 159_992 : 498_654, locale),
        );
        await expect(example).toContainText(
          strict ? "506 × 759 px" : "900 × 1350 px",
        );
        const tip = page.locator("main figure + p");
        if (strict) {
          await expect(tip).toContainText(
            dictionaries[locale].photo.customLimit,
          );
          await expect(tip).toContainText("190");
          await expect(tip.locator("a")).toHaveCount(0);
        } else {
          await expect(tip.locator("a")).toHaveAttribute(
            "href",
            localePath(locale, "resize-image"),
          );
          await expect(tip.locator("a")).toHaveText(resizeCopy[locale].title);
        }
        await page.setViewportSize({ width: 320, height: 720 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      } else if (locale === "uk" && task === "mb1") {
        await expect(page.locator("main h1")).toHaveText(
          "Стиснути фото до 1 МБ",
        );
        await expect(page.locator("[data-guide] h2")).toHaveText(
          "Як зменшити розмір фото до 1 МБ",
        );
        await expect(example).toHaveCount(1);
        await expect(example).toContainText(formatSize(10_498_543, locale));
        await expect(example).toContainText("1600 × 2400 px");
        await expect(example).toContainText(formatSize(882_419, locale));
        await expect(example).toContainText("1200 × 1800 px");
        await expect(page.locator("main figure + p a")).toHaveAttribute(
          "href",
          localePath(locale, "compress"),
        );
      } else await expect(example).toHaveCount(0);
      if (locale === "de" && task === "heic") {
        await expect(page.locator("[data-guide] h2")).toHaveText(
          "Mehrere HEIC-Dateien in JPG umwandeln",
        );
        await expect(page.locator("[data-guide] ol")).toContainText(
          /20 HEIC.*500\u00a0KB.*500\u00a0KB statt 5\u00a0MB/,
        );
        await expect(page.locator("[data-question] p")).toContainText(
          "ohne Konto",
        );
      }
      await expect(
        page.locator(`main ul a[href="${localePath(locale, "resize-image")}"]`),
      ).toHaveText(resizeCopy[locale].title);
      const { photo } = dictionaries[locale];
      if (task === "kb100") {
        const guide = page
          .locator("main ol")
          .filter({ hasText: cropLabels[locale].crop });
        await expect(guide).toContainText(cropLabels[locale].edit);
      }
      await expect(
        page.locator(`main a[href="${localePath(locale, "faq")}#${task}"]`),
      ).toBeVisible();
      const limits = {
        kb100: "100 " + photo.kilobytes,
        kb200: "200 " + photo.kilobytes,
        compress: "500 " + photo.kilobytes,
        mb1: "1 " + photo.megabytes,
        heic: "5 " + photo.megabytes,
        png: "5 " + photo.megabytes,
        webp: "5 " + photo.megabytes,
      };
      await expect(
        page.getByRole("combobox", { name: photo.sizeLimit }),
      ).toHaveText(limits[task]);
      await expect(
        page.getByRole("button", { name: photo.strictLimit }),
      ).toHaveCount(0);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1")).toHaveText(
        {
          kb100: /100/,
          kb200: /200/,
          compress: /500/,
          mb1: /1 (MB|Mo|МБ)/,
          heic: /HEIC.*JPG/,
          png: /PNG.*JPG/,
          webp: /WebP.*JPG/,
        }[task],
      );
      await expect(page).toHaveTitle(
        String(localizedMetadata(locale, task).title),
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        localizedMetadata(locale, task).description!,
      );
      await expect(
        page.locator('script[type="application/ld+json"]'),
      ).toHaveCount(indexable ? 1 : 0);
      if (!indexable)
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
          "content",
          /noindex/,
        );
      else await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      if (origin) {
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          origin + path,
        );
        await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
          "content",
          origin + path,
        );
        await expect(page.locator("head link[hreflang]")).toHaveCount(7);
        await expect(
          page.locator('link[hreflang="x-default"]'),
        ).toHaveAttribute("href", origin + localePath(defaultLocale, task));
      }
      for (const lang of supportedLocales) {
        const href = localePath(lang, task);
        await expect(
          page.locator(`header a[hreflang="${lang}"]`),
        ).toHaveAttribute("href", href);
        if (origin)
          await expect(
            page.locator(`link[hreflang="${lang}"]`),
          ).toHaveAttribute("href", origin + href);
      }
      const siblings =
        task === "heic" || task === "png" || task === "webp"
          ? ([undefined, "heic", "png", "webp"] as const)
          : ([undefined, "kb100", "kb200", "compress", "mb1"] as const);
      for (const other of siblings.filter((key) => key !== task)) {
        await expect(
          page.locator(`main ul a[href="${localePath(locale, other)}"]`),
        ).toBeVisible();
      }
    });
  }
}

test("advertises only indexable language pages to crawlers", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  const sitemap = await request.get("/sitemap.xml");
  expect(robots.ok()).toBe(true);
  expect(sitemap.ok()).toBe(true);

  const rules = await robots.text();
  expect(rules).toMatch(/^Allow: \/$/m);
  const xml = await sitemap.text();
  const urls = Array.from(
    xml.matchAll(/<loc>([^<]+)<\/loc>/g),
    (match) => match[1],
  );
  const { indexable, origin } = siteSeo();
  if (
    process.env.SITE_URL === "https://fittoattach.com" &&
    process.env.SITE_INDEXABLE === "true"
  ) {
    expect(indexable).toBe(true);
  }
  if (indexable) {
    expect(rules).toContain(`Sitemap: ${origin}/sitemap.xml`);
    const datedEntries = xml.match(
      /<url>\s*<loc>[^<]+<\/loc>\s*<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>\s*<\/url>/g,
    );
    expect(datedEntries).toHaveLength(urls.length);
    expect(urls.sort()).toEqual(
      supportedLocales
        .flatMap((locale) =>
          destinations.map((task) => origin + localePath(locale, task)),
        )
        .sort(),
    );
  } else {
    expect(rules).not.toContain("Sitemap:");
    expect(urls).toEqual([]);
    expect(xml).not.toContain("<lastmod>");
  }
});

for (const locale of supportedLocales) {
  test("exports linked questions in " + locale, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const path = localePath(locale, "faq");
    expect((await page.goto(path))?.status()).toBe(200);
    const metadata = localizedMetadata(locale, "faq");
    await expect(page).toHaveTitle(String(metadata.title));
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    const { origin, indexable } = siteSeo("faq");
    if (origin)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        origin + path,
      );
    if (!indexable)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
    for (const lang of supportedLocales) {
      const href = localePath(lang, "faq");
      await expect(
        page.locator(`header a[hreflang="${lang}"]`),
      ).toHaveAttribute("href", href);
      if (origin)
        await expect(page.locator(`link[hreflang="${lang}"]`)).toHaveAttribute(
          "href",
          origin + href,
        );
    }
    for (const task of [undefined, ...tools]) {
      const section = page.locator("#" + (task ?? "home"));
      const example = section.locator("figure");
      await expect(example).toContainText("Chromium");
      await expect(example).toContainText(/× \d+ px.*→ JPEG.*× \d+ px/);
      const link = section.locator("figure + p a");
      await expect(link).toBeVisible();
      expect(
        tools
          .filter((other) => other !== task)
          .map((other) => localePath(locale, other)),
      ).toContain(await link.getAttribute("href"));
      const { questions } = (
        task ? toolCopy[locale][task] : dictionaries[locale]
      ).guide;
      await expect(section.locator("dt")).toHaveText(
        questions.map((item) => item.question),
      );
      await expect(section.locator("dd")).toHaveText(
        questions.map((item) => item.answer),
      );
    }
    await expect(
      page.locator("#compress dd").filter({ hasText: cropLabels[locale].crop }),
    ).toContainText(cropLabels[locale].edit);
    await expect(page.locator("main h1")).toContainText("PDF");
    const pdfLink = page.locator("#pdf h2 a");
    await expect(pdfLink).toHaveText(/PDF.*JPG.*PNG/);
    await expect(pdfLink).toHaveAttribute("href", localePath(locale, "pdf"));
    const answers = page.locator("#pdf dd");
    await expect(answers).toHaveCount(3);
    await expect(answers.last()).toHaveText(/JPG.*PNG/);
    await expect(answers.first()).toContainText("ZIP");
    if (locale === "en") {
      await expect(page.locator("#kb200 dd")).toContainText(
        /JPEG.*190\u00a0KB/,
      );
      await expect(
        page.locator("#compress dd").filter({ hasText: "490 KB" }),
      ).toContainText("JPEG");
    }
    const { edit, crop, apply } = cropLabels[locale];
    for (const label of [edit, crop, apply])
      await expect(answers.nth(1)).toContainText(label);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

for (const locale of supportedLocales) {
  test("exports a dedicated PDF converter in " + locale, async ({ page }) => {
    const path = localePath(locale, "pdf");
    const { origin, indexable } = siteSeo("pdf");
    const meta = localizedMetadata(locale, "pdf");
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page).toHaveTitle(String(meta.title));
    if (locale === "fr") {
      await expect(page).toHaveTitle(/PDF en PNG ou JPG.*Fit to Attach/);
      await expect(page.locator("[data-guide] h2")).toHaveText(
        "Comment convertir un PDF en PNG ?",
      );
      await expect(page.locator("[data-guide] ol")).toContainText(
        /PNG.*JPG.*20 pages.*ZIP/,
      );
      await expect(page.locator("[data-question] h3")).toHaveText(
        "PNG ou JPG pour un document scanné ?",
      );
    } else await expect(page).toHaveTitle(/PDF.*JPG.*PNG.*Fit to Attach/);
    await expect(page.locator("main h1")).toHaveText(/PDF.*JPG.*PNG/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /PDF.*JPG.*PNG.*ZIP/,
    );
    await expect(
      page.locator(
        'header a[aria-current="page"][href="' + path + '"]:not([hreflang])',
      ),
    ).toHaveText(navigationCopy[locale].pdfImages);
    await expect(page.locator('main input[type="file"]')).toHaveAttribute(
      "accept",
      /pdf/,
    );
    await expect(
      page.locator('main a[href="' + localePath(locale, "faq") + '#pdf"]'),
    ).toBeVisible();
    if (!indexable)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
    if (origin)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        origin + path,
      );
    for (const lang of supportedLocales)
      await expect(
        page.locator('header a[hreflang="' + lang + '"]'),
      ).toHaveAttribute("href", localePath(lang, "pdf"));
    if (origin) {
      for (const lang of [...supportedLocales, "x-default"] as const)
        await expect(
          page.locator('link[hreflang="' + lang + '"]'),
        ).toHaveAttribute(
          "href",
          origin +
            localePath(lang === "x-default" ? defaultLocale : lang, "pdf"),
        );
    }
  });
}

for (const locale of supportedLocales) {
  for (const tool of ["images-to-pdf", "resize-image"] as const)
    test(`keeps the ${tool} metadata and FAQ crawlable in ${locale}`, async ({
      page,
    }) => {
      const path = localePath(locale, tool);
      const faq = localePath(locale, "faq");
      const { origin, indexable, languages } = siteSeo(tool);
      const meta = localizedMetadata(locale, tool);
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page).toHaveTitle(String(meta.title));
      if (tool === "resize-image") {
        await expect(page.locator("main h1")).toHaveText(
          resizeCopy[locale].title,
        );
        await expect(
          page.getByRole("combobox", { name: resizeCopy[locale].mode }),
        ).toBeVisible();
        await expect(page.locator("main ol li")).toHaveCount(3);
        await expect(page.locator("main ol")).toContainText("600");
        await expect(
          page.locator(`main ul a[href="${localePath(locale, "kb200")}"]`),
        ).toBeVisible();
      } else
        await expect(page.locator("main h1")).toHaveText(/JPG.*PNG.*HEIC.*PDF/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        meta.description!,
      );
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        "content",
        String(meta.title),
      );
      await expect(
        page.locator('main a[href="' + faq + "#" + tool + '"]'),
      ).toBeVisible();
      if (languages) {
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          origin + path,
        );
        for (const [lang, url] of Object.entries(languages)) {
          await expect(
            page.locator('link[hreflang="' + lang + '"]'),
          ).toHaveAttribute("href", String(url));
        }
      } else {
        await expect(
          page.locator('link[rel="canonical"],link[hreflang]'),
        ).toHaveCount(0);
      }
      const robots = page.locator('meta[name="robots"]');
      if (indexable) await expect(robots).toHaveCount(0);
      else await expect(robots).toHaveAttribute("content", /noindex/);
      await page.goto(faq);
      await expect(page.locator(`#${tool} h2 a`)).toHaveAttribute("href", path);
      const answers = page.locator(`#${tool} dd`);
      await expect(answers.first()).toBeVisible();
      if (tool === "resize-image") {
        await expect(answers).toHaveCount(3);
        await expect(answers.last()).toContainText("1600 × 1200");
      }
    });
}
test("merge help is reciprocal and localized without JavaScript", async ({
  page,
}) => {
  for (const locale of supportedLocales) {
    const path = localePath(locale, "merge-pdf");
    await page.goto(path);
    await expect(page).toHaveTitle(
      mergeGuide[locale].title + " | Fit to Attach",
    );
    await expect(page.locator('main a[href$="#merge-pdf"]')).toHaveAttribute(
      "href",
      localePath(locale, "faq") + "#merge-pdf",
    );
    await page.goto(localePath(locale, "faq"));
    const section = page.locator("section#merge-pdf");
    await expect(section.locator("h2 a")).toHaveAttribute("href", path);
    await expect(section.locator("dt")).toHaveText(
      mergeGuide[locale].questions.map((q) => q.question),
    );
    await expect(section.locator("dd")).toHaveText(
      mergeGuide[locale].questions.map((q) => q.answer),
    );
  }
});

for (const locale of supportedLocales) {
  test(
    "links photo exports and renders localized guidance without JavaScript in " +
      locale,
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(localePath(locale, "blur-photo"));
      const exportTasks = [
        "remove-background",
        "remove-exif",
        "watermark-photo",
      ] as const;
      for (const task of exportTasks) {
        const url = localePath(locale, task);
        await expect(page.locator('main a[href="' + url + '"]')).toBeVisible();
      }
      for (const task of exportTasks) {
        const path = localePath(locale, task);
        expect((await page.goto(path))?.status()).toBe(200);
        const metadata = localizedMetadata(locale, task);
        await expect(page).toHaveTitle(String(metadata.title));
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          "content",
          metadata.description!,
        );
        await expect(page.locator("main ol li")).toHaveCount(3);
        if (task === "watermark-photo")
          await expect(page.locator("main ol li")).toHaveText([
            ...watermarkCopy[locale].steps,
          ]);
        else
          await expect(page.locator("main ol")).toContainText(
            task === "remove-exif" ? "GPS" : "PNG",
          );
        const siblings = exportTasks.filter((other) => other !== task);
        for (const related of [
          ...siblings,
          "blur-photo",
          "resize-image",
          undefined,
        ] as const)
          await expect(
            page.locator('main a[href="' + localePath(locale, related) + '"]'),
          ).toBeVisible();
        await expect(page.locator('main a[href="' + path + '"]')).toHaveCount(
          0,
        );
        const { origin, languages } = siteSeo(task);
        if (origin) {
          await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            origin + path,
          );
          for (const lang of [...supportedLocales, "x-default"])
            await expect(
              page.locator('link[hreflang="' + lang + '"]'),
            ).toHaveAttribute("href", languages![lang]);
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
    },
  );
}
