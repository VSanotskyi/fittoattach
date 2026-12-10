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

export function localePath(locale: Locale) {
  return locale === defaultLocale ? "/" : `/${locale}/`;
}
