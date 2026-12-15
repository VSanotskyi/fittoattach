import { resizeGuide } from "./resize-guide";
import { imagesCopy } from "./images-copy";
import { navigationCopy } from "./navigation-copy";
import type { Metadata } from "next";
import { dictionaries } from "./dictionaries";
import { toolCopy } from "./tool-copy";
import { type Locale, type Destination } from "./locales";
import { siteName, siteSeo } from "./seo";

export function localizedMetadata(
  locale: Locale,
  task?: Destination,
): Metadata {
  const text =
    task === "resize-image"
      ? resizeGuide[locale]
      : task === "images-to-pdf"
        ? imagesCopy[locale]
        : task === "faq"
          ? {
              title: navigationCopy[locale].faqTitle,
              description: navigationCopy[locale].description,
            }
          : task === "pdf"
            ? {
                title: navigationCopy[locale].pdfTitle,
                description: navigationCopy[locale].pdfDescription,
              }
            : task
              ? toolCopy[locale][task]
              : dictionaries[locale];
  const title = task
    ? `${text.title} | ${siteName}`
    : dictionaries[locale].title;
  const { description } = text;
  const { origin, indexable, languages } = siteSeo(task);

  return {
    metadataBase: origin ? new URL(origin) : undefined,
    icons: { icon: { url: "/brand.svg", type: "image/svg+xml", sizes: "any" } },
    title,
    description,
    openGraph: {
      type: "website",
      siteName,
      title,
      description,
      url: languages?.[locale],
    },
    robots: indexable ? undefined : { index: false, follow: true },
    alternates: languages
      ? { canonical: languages[locale], languages }
      : undefined,
  };
}
