import type { ReactNode } from "react";
import type { Locale } from "./locales";

import "../globals.css";
import { themeKey } from "./theme";

const rights = {
  en: "All rights reserved.",
  de: "Alle Rechte vorbehalten.",
  fr: "Tous droits réservés.",
  it: "Tutti i diritti riservati.",
  es: "Todos los derechos reservados.",
  uk: "Усі права захищено.",
} satisfies Record<Locale, string>;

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
      <body className="bg-page font-sans text-foreground">
        {children}
        <footer className="border-t border-border/60 bg-background px-5 py-6 text-center text-sm leading-relaxed text-muted-foreground">
          <p className="text-balance">
            <span className="whitespace-nowrap">
              © {new Date().getUTCFullYear()} Fit to Attach.
            </span>{" "}
            {rights[locale]}
          </p>
        </footer>
      </body>
    </html>
  );
}
