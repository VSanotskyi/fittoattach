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

export const tools = ["compress", "heic"] as const;
export type Tool = (typeof tools)[number];
const slugs: Record<Locale, Record<Tool, string>> = {
  en: {
    compress: "compress-image-to-500kb",
    heic: "heic-to-jpg",
  },
  de: {
    compress: "bild-auf-500-kb-verkleinern",
    heic: "heic-in-jpg-umwandeln",
  },
  fr: {
    compress: "compresser-image-500-ko",
    heic: "convertir-heic-en-jpg",
  },
  it: {
    compress: "comprimere-foto-500-kb",
    heic: "convertire-heic-in-jpg",
  },
  es: {
    compress: "comprimir-imagen-500-kb",
    heic: "convertir-heic-a-jpg",
  },
  uk: {
    compress: "stysnuty-foto-do-500-kb",
    heic: "heic-u-jpg",
  },
};

export function localePath(locale: Locale, task?: Tool) {
  const root = locale === defaultLocale ? "/" : `/${locale}/`;
  return task ? `${root}${slugs[locale][task]}/` : root;
}
