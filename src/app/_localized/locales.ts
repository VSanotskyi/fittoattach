export const defaultLocale = "en";

export const locales = {
  en: "English",
  de: "Deutsch",
  fr: "Français",
  it: "Italiano",
  es: "Español",
  uk: "Українська",
} as const;

export type Locale = keyof typeof locales;

export function isLocale(value: string): value is Locale {
  return Object.hasOwn(locales, value);
}

export const supportedLocales = Object.keys(locales).filter(isLocale);

export const tools = [
  "kb100",
  "kb200",
  "compress",
  "mb1",
  "heic",
  "png",
  "webp",
] as const;
export type Tool = (typeof tools)[number];
const slugs: Record<Locale, Record<Tool, string>> = {
  en: {
    kb100: "compress-image-to-100kb",
    kb200: "compress-image-to-200kb",
    mb1: "compress-image-to-1mb",
    png: "png-to-jpg",
    webp: "webp-to-jpg",

    compress: "compress-image-to-500kb",
    heic: "heic-to-jpg",
  },
  de: {
    kb100: "bild-auf-100-kb-verkleinern",
    kb200: "bild-auf-200-kb-verkleinern",
    mb1: "bild-auf-1-mb-verkleinern",
    png: "png-in-jpg-umwandeln",
    webp: "webp-in-jpg-umwandeln",

    compress: "bild-auf-500-kb-verkleinern",
    heic: "heic-in-jpg-umwandeln",
  },
  fr: {
    kb100: "compresser-image-100-ko",
    kb200: "compresser-image-200-ko",
    mb1: "compresser-image-1-mo",
    png: "convertir-png-en-jpg",
    webp: "convertir-webp-en-jpg",

    compress: "compresser-image-500-ko",
    heic: "convertir-heic-en-jpg",
  },
  it: {
    kb100: "comprimere-foto-100-kb",
    kb200: "comprimere-foto-200-kb",
    mb1: "comprimere-foto-1-mb",
    png: "convertire-png-in-jpg",
    webp: "convertire-webp-in-jpg",

    compress: "comprimere-foto-500-kb",
    heic: "convertire-heic-in-jpg",
  },
  es: {
    kb100: "comprimir-imagen-100-kb",
    kb200: "comprimir-imagen-200-kb",
    mb1: "comprimir-imagen-1-mb",
    png: "convertir-png-a-jpg",
    webp: "convertir-webp-a-jpg",

    compress: "comprimir-imagen-500-kb",
    heic: "convertir-heic-a-jpg",
  },
  uk: {
    kb100: "stysnuty-foto-do-100-kb",
    kb200: "stysnuty-foto-do-200-kb",
    mb1: "stysnuty-foto-do-1-mb",
    png: "png-u-jpg",
    webp: "webp-u-jpg",

    compress: "stysnuty-foto-do-500-kb",
    heic: "heic-u-jpg",
  },
};

export type Destination =
  | Tool
  | "merge-pdf"
  | "compress-pdf"
  | "blur-photo"
  | "watermark-photo"
  | "remove-exif"
  | "remove-background"
  | "resize-image"
  | "images-to-pdf"
  | "pdf"
  | "faq";
export const destinations = [
  undefined,
  ...tools,
  "blur-photo",
  "watermark-photo",
  "remove-exif",
  "remove-background",
  "resize-image",
  "pdf",
  "compress-pdf",
  "merge-pdf",
  "images-to-pdf",
  "faq",
] as const;

export function localePath(locale: Locale, task?: Destination) {
  const root = locale === defaultLocale ? "/" : `/${locale}/`;
  if (
    task === "blur-photo" ||
    task === "watermark-photo" ||
    task === "remove-exif" ||
    task === "remove-background" ||
    task === "resize-image" ||
    task === "merge-pdf" ||
    task === "compress-pdf" ||
    task === "images-to-pdf" ||
    task === "faq" ||
    task === "pdf"
  )
    return root + task + "/";
  return task ? `${root}${slugs[locale][task]}/` : root;
}
