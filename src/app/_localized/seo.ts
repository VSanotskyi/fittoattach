import {
  defaultLocale,
  localePath,
  supportedLocales,
  type Destination,
} from "./locales";

export const siteName = "Fit to Attach";
export const themeColor = "#006c5d";

export function siteSeo(task?: Destination) {
  const raw = process.env.SITE_URL;
  let origin: string | undefined;

  if (raw) {
    try {
      const url = new URL(raw);
      if (
        url.protocol === "https:" &&
        !url.username &&
        !url.password &&
        url.pathname === "/" &&
        !url.search &&
        !url.hash &&
        /\.[a-z][a-z0-9-]*$/i.test(url.hostname) &&
        !/\.(invalid|test|example|localhost|local)$/i.test(url.hostname)
      ) {
        origin = url.origin;
      }
    } catch {
      // A malformed origin is never published in metadata.
    }
  }

  const indexable = Boolean(origin) && process.env.SITE_INDEXABLE === "true";
  const languages = origin
    ? Object.fromEntries([
        ...supportedLocales.map((locale) => [
          locale,
          origin + localePath(locale, task),
        ]),
        ["x-default", origin + localePath(defaultLocale, task)],
      ])
    : undefined;

  return { origin, indexable, languages };
}
