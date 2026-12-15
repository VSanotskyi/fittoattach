import { join } from "node:path";
import { createElement, type ComponentType, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { it, expect } from "vitest";
import {
  defaultLocale,
  destinations,
  localePath,
  supportedLocales,
} from "../../src/app/_localized/locales";
import { localizedMetadata } from "../../src/app/_localized/metadata";
import type { Metadata } from "next";

it.each(supportedLocales)(
  "renders every %s route with the correct layout, metadata and navigation",
  async (locale) => {
    const root = join(
      process.cwd(),
      "src/app",
      locale === defaultLocale ? "(default)" : locale,
    );
    const {
      default: Layout,
      metadata: home,
    }: {
      default: ComponentType<{ children?: ReactNode }>;
      metadata: Metadata;
    } = await import(join(root, "layout.tsx"));
    for (const task of destinations) {
      const slug = localePath(locale, task).slice(localePath(locale).length);
      const {
        default: Page,
        metadata,
      }: { default: ComponentType; metadata?: Metadata } = await import(
        join(root, slug, "page.tsx")
      );
      const expected = localizedMetadata(locale, task);
      expect(metadata ?? home, slug).toEqual(expected);
      const html = renderToStaticMarkup(
        createElement(Layout, null, createElement(Page)),
      );
      expect(html).toContain('<html lang="' + locale + '"');
      expect(html.match(/<h1\b/g), slug).toHaveLength(1);
      const header = html.split("</header>")[0];
      for (const language of supportedLocales) {
        expect(header, slug).toContain(
          'href="' + localePath(language, task) + '"',
        );
      }
    }
  },
);
