import { afterEach, describe, expect, it, vi } from "vitest";
import { localizedMetadata } from "../../src/app/_localized/metadata";
import robots from "../../src/app/robots";
import sitemap from "../../src/app/sitemap";

afterEach(() => vi.unstubAllEnvs());

describe("static SEO settings", () => {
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

  it("lists six self-canonical pages and reciprocal alternates at launch", () => {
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
    expect(sitemap()).toEqual(Object.values(expected).map((url) => ({ url })));
    expect(robots().sitemap).toBe("https://fittoattach.com/sitemap.xml");
  });
});
