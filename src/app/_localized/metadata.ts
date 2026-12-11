import type { Metadata } from "next";
import { dictionaries } from "./dictionaries";
import { type Locale } from "./locales";
import { siteSeo } from "./seo";

export function localizedMetadata(locale: Locale): Metadata {
  const { title, description } = dictionaries[locale];
  const { origin, indexable, languages } = siteSeo();

  return {
    metadataBase: origin ? new URL(origin) : undefined,
    icons: { icon: { url: "/brand.svg", type: "image/svg+xml", sizes: "any" } },
    title,
    description,
    robots: indexable ? undefined : { index: false, follow: true },
    alternates: languages
      ? { canonical: languages[locale], languages }
      : undefined,
  };
}
