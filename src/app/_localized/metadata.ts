import type { Metadata } from "next";
import { dictionaries } from "./dictionaries";
import { toolCopy } from "./tool-copy";
import { type Locale, type Tool } from "./locales";
import { siteName, siteSeo } from "./seo";

export function localizedMetadata(locale: Locale, task?: Tool): Metadata {
  const text = task ? toolCopy[locale][task] : dictionaries[locale];
  const title = task
    ? `${text.heading} | ${siteName}`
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
