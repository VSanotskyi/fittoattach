import { describe, expect, it } from "vitest";
import {
  defaultLocale,
  isLocale,
  localePath,
  supportedLocales,
} from "../../app/_localized/locales";
import { dictionaries } from "../../app/_localized/dictionaries";

describe("locale routing", () => {
  it("uses English at the root and stable URLs for translations", () => {
    expect(defaultLocale).toBe("en");
    expect(supportedLocales.map(localePath)).toEqual([
      "/",
      "/de/",
      "/fr/",
      "/it/",
      "/es/",
      "/uk/",
    ]);
  });

  it("rejects unsupported and inherited locale keys", () => {
    for (const value of ["", "gb", "uk-UA", "toString", "__proto__"]) {
      expect(isLocale(value)).toBe(false);
    }
    expect(supportedLocales.every(isLocale)).toBe(true);
  });

  it.each(supportedLocales)(
    "provides matching, nonempty copy for %s",
    (locale) => {
      expect(Object.keys(dictionaries[locale]).sort()).toEqual(
        Object.keys(dictionaries.en).sort(),
      );
      expect(
        Object.values(dictionaries[locale]).every(
          (value) => value.trim().length > 0,
        ),
      ).toBe(true);
    },
  );
});
