import { createElement, type ComponentType } from "react";
import { renderStatic, staticRoutes } from "./render-static";
import { it, expect } from "vitest";
import {
  supportedLocales,
  localePath,
  defaultLocale,
} from "../../src/app/_localized/locales";
const routes = import.meta.glob<{ default: ComponentType }>(
  "../../src/app/**/page.tsx",
);

it.each(staticRoutes)(
  "renders navigation and file controls at $url without client scripts",
  async ({ locale, task, url }) => {
    const path = (locale === defaultLocale ? "/(default)" : "") + url;
    const route = await routes["../../src/app" + path + "page.tsx"]();
    const html = await renderStatic(createElement(route.default));
    const header = html.split("</header>")[0];
    for (const language of supportedLocales) {
      expect(header).toContain('href="' + localePath(language, task) + '"');
      expect(header.toLowerCase()).toContain('hreflang="' + language + '"');
    }
    expect(header).toContain("<summary");
    expect(html).not.toMatch(/<dialog\b|<svg(?![^>]*\blucide\b)/);
    const inputs = html.match(/<input[^>]*type="file"[^>]*>/g) ?? [];
    expect(inputs, path).toHaveLength(task === "faq" ? 0 : 1);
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
  },
);
