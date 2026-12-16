import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { it, expect } from "vitest";
import {
  supportedLocales,
  localePath,
  destinations,
} from "../../src/app/_localized/locales";
const routes = import.meta.glob<{ default: ComponentType }>(
  "../../src/app/**/page.tsx",
);

it.each(supportedLocales)(
  "renders the %s navigation and file controls without client scripts",
  async (locale) => {
    for (const task of destinations) {
      const path =
        (locale === "en" ? "/(default)" : "") + localePath(locale, task);
      const route = await routes["../../src/app" + path + "page.tsx"]();
      const html = renderToStaticMarkup(createElement(route.default));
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
          task === "organize-pdf" ||
            task === "merge-pdf" ||
            task === "split-pdf" ||
            task === "sign-pdf" ||
            task === "pdf" ||
            task === "compress-pdf"
            ? "application/pdf"
            : "image/jpeg",
        );
    }
  },
);
