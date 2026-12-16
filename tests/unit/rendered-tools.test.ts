import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { it, expect } from "vitest";
import { PageContent } from "../../src/app/_localized/page-content";
import { FaqPage } from "../../src/app/_localized/faq-page";
import { supportedLocales, localePath } from "../../src/app/_localized/locales";

it.each(supportedLocales)(
  "renders the %s navigation and file controls without client scripts",
  (locale) => {
    for (const task of [
      undefined,
      "blur-photo",
      "watermark-photo",
      "remove-exif",
      "remove-background",
      "compress-pdf",
      "merge-pdf",
      "images-to-pdf",
      "pdf",
      "faq",
    ] as const) {
      const html = renderToStaticMarkup(
        task === "faq"
          ? createElement(FaqPage, { locale })
          : createElement(PageContent, { locale, task }),
      );
      const header = html.split("</header>")[0];
      for (const language of supportedLocales) {
        expect(header).toContain('href="' + localePath(language, task) + '"');
        expect(header.toLowerCase()).toContain('hreflang="' + language + '"');
      }
      expect(header).toContain("<summary");
      expect(html).not.toMatch(/<dialog\b|<svg(?![^>]*\blucide\b)/);
      const inputs = html.match(/<input[^>]*type="file"[^>]*>/g) ?? [];
      expect(inputs).toHaveLength(task === "faq" ? 0 : 1);
      if (task !== "faq")
        expect(inputs[0]).toContain(
          task === "merge-pdf" || task === "pdf" || task === "compress-pdf"
            ? "application/pdf"
            : "image/jpeg",
        );
    }
  },
);
