import { ocrCopy } from "./ocr-copy";
import { idPhotoCopy } from "./id-photo-copy";
import { organizeCopy } from "./organize-copy";
import { pdfActions } from "./pdf-actions-copy";
import { mergeGuide } from "./merge-guide";
import { mergeCopy } from "./merge-copy";
import { compressCopy } from "./compress-copy";
import { blurCopy } from "./blur-copy";
import { watermarkCopy } from "./watermark-copy";
import { privacyCopy } from "./privacy-copy";
import { backgroundCopy } from "./background-copy";
import { resizeCopy } from "./resize-copy";
import { resizeGuide } from "./resize-guide";
import { imagesCopy } from "./images-copy";
import { navigationCopy } from "./navigation-copy";
import type { Metadata, Viewport } from "next";
import { dictionaries } from "./dictionaries";
import { toolCopy } from "./tool-copy";
import { supportedLocales, type Locale, type Destination } from "./locales";
import { siteName, siteSeo, themeColor } from "./seo";

export const viewport: Viewport = { themeColor };
export const cardSize = { width: 1200, height: 630 };

const openGraphLocales = {
  en: "en_US",
  de: "de_DE",
  fr: "fr_FR",
  it: "it_IT",
  es: "es_ES",
  uk: "uk_UA",
} satisfies Record<Locale, string>;

function pageCopy(locale: Locale, task?: Destination) {
  const nav = navigationCopy[locale];
  switch (task) {
    case "faq":
      return {
        heading: nav.faqTitle,
        title: nav.faqTitle,
        description: nav.description,
      };
    case "pdf":
      return {
        heading: nav.pdfHeading,
        title: nav.pdfTitle,
        description: nav.pdfDescription,
      };
    case "ocr": {
      const { title, search, description } = ocrCopy[locale];
      return { heading: title, title: search, description };
    }
    case "id-photo":
    case "organize-pdf": {
      const { title, search, description } =
        task === "id-photo" ? idPhotoCopy[locale] : organizeCopy[locale];
      return { heading: title, title: search, description };
    }
    case "split-pdf":
    case "sign-pdf": {
      const { title, description, search } = pdfActions[locale][task];
      return { heading: title, title: search, description };
    }
    case "merge-pdf":
      return { ...mergeGuide[locale], heading: mergeCopy[locale].title };
    case "compress-pdf":
      return {
        title: compressCopy[locale].searchTitle,
        description: compressCopy[locale].description,
        heading: compressCopy[locale].title,
      };
    case "images-to-pdf":
      return { ...imagesCopy[locale], heading: imagesCopy[locale].title };
    case "watermark-photo": {
      const { title, search, description } = watermarkCopy[locale];
      return { heading: title, title: search, description };
    }
    case "blur-photo": {
      const { title, description } = blurCopy[locale];
      return { heading: title, title, description };
    }
    case "remove-exif":
    case "remove-background": {
      const copy =
        task === "remove-exif" ? privacyCopy[locale] : backgroundCopy[locale];
      return {
        title: copy.search,
        description: copy.description,
        heading: copy.title,
      };
    }
    case "resize-image":
      return { ...resizeGuide[locale], heading: resizeCopy[locale].title };
    default:
      return task ? toolCopy[locale][task] : dictionaries[locale];
  }
}

export function socialCard(locale: Locale, task?: Destination) {
  const { heading, title, description } = pageCopy(locale, task);
  return {
    heading,
    title: task ? `${title} | ${siteName}` : title,
    description,
    image: `${locale}-${task ?? "home"}.png`,
  };
}

export function localizedMetadata(
  locale: Locale,
  task?: Destination,
): Metadata {
  const { heading, title, description, image } = socialCard(locale, task);
  const { origin, indexable, languages } = siteSeo(task);
  const preview = origin
    ? { url: origin + "/social/" + image, alt: heading + " | " + siteName }
    : undefined;

  return {
    metadataBase: origin ? new URL(origin) : undefined,
    applicationName: siteName,
    appleWebApp: { capable: true, title: siteName },
    manifest: "/app-assets/" + locale + ".webmanifest",
    icons: {
      icon: { url: "/brand.svg", type: "image/svg+xml", sizes: "any" },
      apple: {
        url: "/app-assets/icon-180.png",
        sizes: "180x180",
        type: "image/png",
      },
    },
    title,
    description,
    openGraph: {
      type: "website",
      locale: openGraphLocales[locale],
      alternateLocale: supportedLocales
        .filter((other) => other !== locale)
        .map((other) => openGraphLocales[other]),
      siteName,
      title,
      description,
      url: languages?.[locale],
      images: preview
        ? [{ ...preview, ...cardSize, type: "image/png" }]
        : undefined,
    },
    twitter: preview
      ? { card: "summary_large_image", title, description, images: [preview] }
      : undefined,
    robots: indexable ? undefined : { index: false, follow: true },
    alternates: languages
      ? { canonical: languages[locale], languages }
      : undefined,
  };
}
