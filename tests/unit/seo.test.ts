import { afterEach, describe, expect, it, vi } from "vitest";
import { localizedMetadata } from "../../src/app/_localized/metadata";
import {
  localePath,
  supportedLocales,
  destinations,
} from "../../src/app/_localized/locales";
import robots from "../../src/app/robots";
import sitemap from "../../src/app/sitemap";

afterEach(() => vi.unstubAllEnvs());

describe("static SEO settings", () => {
  it("keeps OCR and watermark search titles concise across locales", () => {
    for (const locale of supportedLocales) {
      for (const task of ["ocr", "watermark-photo"] as const) {
        const title = String(localizedMetadata(locale, task).title);
        expect(title).toMatch(/ \| Fit to Attach$/);
        expect(title.length, title).toBeLessThanOrEqual(60);
        if (task === "ocr") expect(title).toMatch(/PDF/);
      }
    }
  });

  it("gives every localized page a distinct title and description", () => {
    const pages = supportedLocales.flatMap((locale) =>
      destinations.map((task) => localizedMetadata(locale, task)),
    );
    for (const field of ["title", "description"] as const) {
      const values = pages.map((page) => page[field]);
      expect(new Set(values).size).toBe(138);
      for (const value of values) expect(value).toMatch(/\S/);
    }
  });

  it.each([
    ["en", "kb200", "Compress an Image to 200 KB Online"],
    ["en", "compress", "Compress JPG or PNG to 500 KB"],
    ["uk", "compress-pdf", "Стиснути PDF онлайн без завантаження на сервер"],
    ["en", "split-pdf", "Split PDF online by page range or extract pages"],
    ["uk", "id-photo", "Фото на документи онлайн за розміром у пікселях"],
    ["en", "organize-pdf", "Reorder, rotate and delete PDF pages online"],
    ["uk", "sign-pdf", "Підписати PDF онлайн від руки"],
    ["uk", "mb1", "Стиснути фото до 1 МБ для анкети"],
    ["de", "heic", "HEIC in JPG umwandeln – bis zu 20 Fotos"],
    ["fr", "pdf", "Convertir un PDF en PNG ou JPG sur votre appareil"],
  ] as const)(
    "publishes the localized search title for %s/%s",
    (locale, task, title) => {
      const origin = "https://fittoattach.com";
      vi.stubEnv("SITE_URL", origin);
      vi.stubEnv("SITE_INDEXABLE", "true");
      const url = origin + localePath(locale, task);
      const branded = title + " | Fit to Attach";
      expect(localizedMetadata(locale, task)).toMatchObject({
        title: branded,
        openGraph: { title: branded, url },
        twitter: { title: branded },
        alternates: { canonical: url },
      });
      expect(sitemap().find((entry) => entry.url === url)?.lastModified).toBe(
        [
          "id-photo",
          "organize-pdf",
          "kb200",
          "compress",
          "compress-pdf",
          "pdf",
        ].includes(task)
          ? "2026-12-17"
          : "2026-12-16",
      );
    },
  );

  it("dates home, new tools and FAQ in all locales and the revised compression pages only in English", () => {
    const origin = "https://fittoattach.com";
    vi.stubEnv("SITE_URL", origin);
    vi.stubEnv("SITE_INDEXABLE", "true");
    const dates = new Map(
      sitemap().map(({ url, lastModified }) => [url, lastModified]),
    );
    for (const locale of supportedLocales) {
      for (const task of [
        undefined,
        "organize-pdf",
        "pdf",
        "compress-pdf",
        "images-to-pdf",
        "id-photo",
        "ocr",
        "faq",
      ] as const)
        expect(dates.get(origin + localePath(locale, task))).toBe("2026-12-17");
      for (const task of ["kb200", "compress"] as const)
        expect(dates.get(origin + localePath(locale, task))).toBe(
          locale === "en" ? "2026-12-17" : "2026-12-15",
        );
    }
  });

  it.each([
    undefined,
    "https://fit-to-attach.invalid",
    "http://fittoattach.com",
    "https://fittoattach.com/subpath",
  ])("never publishes invalid origins or indexes a preview (%s)", (url) => {
    vi.stubEnv("SITE_URL", url);
    vi.stubEnv("SITE_INDEXABLE", "true");
    expect(localizedMetadata("en")).toMatchObject({ robots: { index: false } });
    expect(localizedMetadata("en").alternates).toBeUndefined();
    expect(robots()).toEqual({ rules: { userAgent: "*", allow: "/" } });
    expect(sitemap()).toEqual([]);
  });

  it("keeps previews with a configured canonical origin out of the index", () => {
    vi.stubEnv("SITE_URL", "https://fittoattach.com");
    vi.stubEnv("SITE_INDEXABLE", "false");
    expect(localizedMetadata("uk")).toMatchObject({
      robots: { index: false },
      alternates: { canonical: "https://fittoattach.com/uk/" },
    });
    expect(sitemap()).toEqual([]);
  });

  it("lists 138 unique URLs and reciprocal home alternates", () => {
    vi.stubEnv("SITE_URL", "https://fittoattach.com/");
    vi.stubEnv("SITE_INDEXABLE", "true");
    const expected = {
      en: "https://fittoattach.com/",
      de: "https://fittoattach.com/de/",
      fr: "https://fittoattach.com/fr/",
      it: "https://fittoattach.com/it/",
      es: "https://fittoattach.com/es/",
      uk: "https://fittoattach.com/uk/",
    } as const;
    for (const locale of ["en", "de", "fr", "it", "es", "uk"] as const) {
      expect(localizedMetadata(locale).robots).toBeUndefined();
      expect(localizedMetadata(locale).alternates).toEqual({
        canonical: expected[locale],
        languages: { ...expected, "x-default": expected.en },
      });
    }
    const all = sitemap();
    expect(new Set(all.map(({ url }) => url)).size).toBe(138);
    expect(all).toHaveLength(138);
    const entries = all.filter(({ url }) =>
      Object.values<string>(expected).includes(url),
    );
    expect(entries.map(({ url }) => url)).toEqual(Object.values(expected));
    for (const { lastModified } of all) {
      expect(lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(String(lastModified)).toISOString().slice(0, 10)).toBe(
        lastModified,
      );
    }
    expect(robots().sitemap).toBe("https://fittoattach.com/sitemap.xml");
  });
});
