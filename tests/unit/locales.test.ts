import { describe, expect, it } from "vitest";
import {
  defaultLocale,
  isLocale,
  localePath,
  supportedLocales,
} from "../../src/app/_localized/locales";
import { dictionaries } from "../../src/app/_localized/dictionaries";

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
      const { photo, ...page } = dictionaries[locale];
      const { errors, ...labels } = photo;
      expect(Object.keys(page).sort()).toEqual(
        Object.keys(dictionaries.en)
          .filter((key) => key !== "photo")
          .sort(),
      );
      expect(Object.keys(labels).sort()).toEqual(
        Object.keys(dictionaries.en.photo)
          .filter((key) => key !== "errors")
          .sort(),
      );
      expect(Object.keys(errors).sort()).toEqual(
        Object.keys(dictionaries.en.photo.errors).sort(),
      );
      for (const value of [
        ...Object.values(page),
        ...Object.values(labels),
        ...Object.values(errors),
      ]) {
        expect(value.trim()).not.toBe("");
      }
      expect(labels.openPreview).toContain("{photo}");
      expect(labels.batchLimit).toContain("20");
      expect(labels.batchSaveFile).toContain("{file}");
    },
  );
});
