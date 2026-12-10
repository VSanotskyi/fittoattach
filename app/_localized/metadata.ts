import type { Metadata } from "next";
import { dictionaries } from "./dictionaries";
import {
  defaultLocale,
  localePath,
  supportedLocales,
  type Locale,
} from "./locales";

export function localizedMetadata(locale: Locale): Metadata {
  const { title, description } = dictionaries[locale];

  return {
    metadataBase: new URL(
      process.env.SITE_URL ?? "https://fit-to-attach.invalid",
    ),
    icons: { icon: { url: "/brand.svg", type: "image/svg+xml", sizes: "any" } },
    title,
    description,
    alternates: {
      canonical: localePath(locale),
      languages: Object.fromEntries([
        ...supportedLocales.map((language) => [language, localePath(language)]),
        ["x-default", localePath(defaultLocale)],
      ]),
    },
  };
}
