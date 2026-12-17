import type { MetadataRoute } from "next";
import {
  supportedLocales,
  destinations,
  localePath,
  type Locale,
  type Destination,
} from "./_localized/locales";
import { siteSeo } from "./_localized/seo";

export const dynamic = "force-static";

// Keep publication dates independent of build time. Override individual
// entries when only one translation or workflow changes.
const published = {
  "blur-photo": "2026-12-16",
  "watermark-photo": "2026-12-16",
  "remove-exif": "2026-12-16",
  "remove-background": "2026-12-16",
  "id-photo": "2026-12-17",
  "resize-image": "2026-12-16",
  "split-pdf": "2026-12-16",
  "sign-pdf": "2026-12-16",
  "organize-pdf": "2026-12-17",
  "merge-pdf": "2026-12-16",
  "compress-pdf": "2026-12-16",
  "images-to-pdf": "2026-12-16",
  ocr: "2026-12-17",
  pdf: "2026-12-16",
  faq: "2026-12-17",
  home: "2026-12-17",
  kb100: "2026-12-15",
  kb200: "2026-12-15",
  compress: "2026-12-15",
  mb1: "2026-12-15",
  heic: "2026-12-15",
  png: "2026-12-15",
  webp: "2026-12-15",
};
const contentDates: Record<Locale, Record<Destination | "home", string>> = {
  en: { ...published, kb200: "2026-12-17", compress: "2026-12-17" },
  de: { ...published, heic: "2026-12-16" },
  fr: published,
  it: published,
  es: published,
  uk: { ...published, mb1: "2026-12-16" },
};

export default function sitemap(): MetadataRoute.Sitemap {
  const { indexable, origin } = siteSeo();
  if (!indexable || !origin) return [];

  return supportedLocales.flatMap((locale) =>
    destinations.map((task) => ({
      url: origin + localePath(locale, task),
      lastModified: contentDates[locale][task ?? "home"],
    })),
  );
}
