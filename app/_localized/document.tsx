import type { ReactNode } from "react";
import type { Locale } from "./locales";
import { SiteHeader } from "./site-header";
import "../globals.css";

export function Document({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  return (
    <html lang={locale}>
      <body className="bg-stone-50 font-sans text-stone-950">
        <SiteHeader locale={locale} />
        {children}
      </body>
    </html>
  );
}
