import type { MetadataRoute } from "next";
import { supportedLocales } from "./_localized/locales";
import { siteSeo } from "./_localized/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { indexable, languages } = siteSeo();
  if (!indexable || !languages) return [];

  return supportedLocales.map((locale) => ({ url: languages[locale] }));
}
