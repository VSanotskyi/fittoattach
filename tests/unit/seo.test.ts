import { afterEach, describe, expect, it, vi } from "vitest";
import { localizedMetadata } from "../../src/app/_localized/metadata";
import {
  supportedLocales,
  destinations,
} from "../../src/app/_localized/locales";
import robots from "../../src/app/robots";
import sitemap from "../../src/app/sitemap";

afterEach(() => vi.unstubAllEnvs());

describe("static SEO settings", () => {
  it("gives every localized page a distinct title and description", () => {
    const pages = supportedLocales.flatMap((locale) =>
      destinations.map((task) => localizedMetadata(locale, task)),
    );
    for (const field of ["title", "description"] as const) {
      const values = pages.map((page) => page[field]);
      expect(new Set(values).size).toBe(108);
      for (const value of values) expect(value).toMatch(/\S/);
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

  it("lists 108 unique URLs and reciprocal home alternates", () => {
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
    expect(new Set(all.map(({ url }) => url)).size).toBe(108);
    expect(all).toHaveLength(108);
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
