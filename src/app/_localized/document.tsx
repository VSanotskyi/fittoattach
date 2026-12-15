import type { ReactNode } from "react";
import type { Locale } from "./locales";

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
      <body className="bg-page font-sans text-foreground">{children}</body>
    </html>
  );
}
