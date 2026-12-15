import { describe, expect, it } from "vitest";
import {
  defaultLocale,
  isLocale,
  localePath,
  supportedLocales,
} from "../../src/app/_localized/locales";
import { cropLabels } from "../../src/app/_localized/crop-labels";
import { dictionaries } from "../../src/app/_localized/dictionaries";

describe("locale routing", () => {
  it("uses English at the root and stable URLs for translations", () => {
    expect(defaultLocale).toBe("en");
    expect(supportedLocales.map((locale) => localePath(locale))).toEqual([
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
      const { photo, guide, ...page } = dictionaries[locale];
      const { errors, ...labels } = photo;
      expect(Object.keys(page).sort()).toEqual(
        Object.keys(dictionaries.en)
          .filter((key) => key !== "photo" && key !== "guide")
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
      expect(guide.steps).toHaveLength(3);
      expect(guide.questions).toHaveLength(5);
      const { edit, adjust, crop, apply, reset } = cropLabels[locale];
      for (const term of [edit, crop, "1:1", apply, reset])
        expect(guide.questions[3].answer).toContain(term);
      for (const term of [edit, adjust, apply])
        expect(guide.questions[4].answer).toContain(term);
      expect(guide.questions[0].answer).toContain(
        `${new Intl.NumberFormat(locale).format(1.9)} ${labels.megabytes}`,
      );
      expect(guide.questions[1].answer).toContain(labels.kilobytes);
      for (const value of [
        guide.heading,
        ...guide.steps,
        ...guide.questions.flatMap(({ question, answer }) => [
          question,
          answer,
        ]),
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
