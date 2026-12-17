import type { ReactNode } from "react";
import type { Locale } from "./locales";

import "../globals.css";
import { themeKey } from "./theme";
import { OfflineTools } from "./offline-tools";
import { offlineCopy } from "./offline-copy";
import { ocrCopy } from "./ocr-copy";
import { backgroundCopy } from "./background-copy";
import { dictionaries } from "./dictionaries";

const skipToContent = {
  en: "Skip to content",
  de: "Zum Inhalt springen",
  fr: "Aller au contenu",
  it: "Vai al contenuto",
  es: "Saltar al contenido",
  uk: "Перейти до вмісту",
} satisfies Record<Locale, string>;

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
        <a
          href="#main-content"
          className="fixed top-0 left-2 z-50 -translate-y-full rounded-md bg-primary px-4 py-3 text-primary-foreground focus:translate-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {skipToContent[locale]}
        </a>
        {children}
        <footer className="border-t border-border/60 bg-background px-5 py-6 text-center text-sm leading-relaxed text-muted-foreground">
          <OfflineTools
            locale={locale}
            copy={{
              ...offlineCopy[locale],
              background: backgroundCopy[locale].menu,
              ocr: ocrCopy[locale].menu,
              language: ocrCopy[locale].language,
              cancel: dictionaries[locale].photo.cancel,
            }}
          />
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
