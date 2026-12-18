import { join } from "node:path";
import { createElement, type ComponentType, type ReactNode } from "react";
import { renderStatic, staticRoutes } from "./render-static";
import { it, expect } from "vitest";
import {
  defaultLocale,
  localePath,
  supportedLocales,
} from "../../src/app/_localized/locales";
import { localizedMetadata } from "../../src/app/_localized/metadata";
import type { Metadata } from "next";

it.each(staticRoutes)(
  "renders $url with the correct layout, metadata and navigation",
  async ({ locale, task, url }) => {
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
    const slug = url.slice(localePath(locale).length);
    const {
      default: Page,
      metadata,
    }: { default: ComponentType; metadata?: Metadata } = await import(
      join(root, slug, "page.tsx")
    );
    const expected = localizedMetadata(locale, task);
    expect(metadata ?? home, slug).toEqual(expected);
    const html = await renderStatic(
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
  },
);
