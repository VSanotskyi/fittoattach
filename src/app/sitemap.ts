import type { MetadataRoute } from "next";
import {
  supportedLocales,
  tools,
  localePath,
  type Locale,
} from "./_localized/locales";
import { siteSeo } from "./_localized/seo";

export const dynamic = "force-static";

// Update only the locales whose published content changed, never on rebuild.
const contentDates: Record<Locale, string> = {
  en: "2026-12-14",
  de: "2026-12-14",
  fr: "2026-12-14",
  it: "2026-12-14",
  es: "2026-12-14",
  uk: "2026-12-14",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const { indexable, origin } = siteSeo();
  if (!indexable || !origin) return [];

  return supportedLocales.flatMap((locale) => [
    { url: origin + localePath(locale), lastModified: contentDates[locale] },
    // Add lastmod only once the new pages have a verified publication date.
    ...tools.map((task) => ({ url: origin + localePath(locale, task) })),
  ]);
}
