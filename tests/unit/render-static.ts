import type { ReactNode } from "react";
import { prerender } from "react-dom/static";
import {
  destinations,
  localePath,
  supportedLocales,
} from "../../src/app/_localized/locales";

// Give every page its own test deadline, including the first cold import.
export const staticRoutes = supportedLocales.flatMap((locale) =>
  destinations.map((task) => ({ locale, task, url: localePath(locale, task) })),
);

// Wait for route-specific modules as the static export does. No client JS runs.
export async function renderStatic(tree: ReactNode) {
  const { prelude } = await prerender(tree);
  return new Response(prelude).text();
}
