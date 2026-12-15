import type { ReactNode } from "react";
import type { Locale } from "./locales";

import "../globals.css";
import { themeKey } from "./theme";

// Apply a saved override before the first paint of the static export.
// No override means CSS follows the device, including live changes.
const restoreTheme = `try {
  const value = localStorage.getItem("${themeKey}");
  if (value === "dark" || value === "light") document.documentElement.dataset.theme = value;
} catch {}`;

export function Document({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
      </head>
      <body className="bg-page font-sans text-foreground">{children}</body>
    </html>
  );
}
