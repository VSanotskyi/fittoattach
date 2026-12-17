import type { ReactNode } from "react";
import { Document } from "../_localized/document";
import { defaultLocale } from "../_localized/locales";
import { localizedMetadata } from "../_localized/metadata";

export { viewport } from "../_localized/metadata";

export const metadata = localizedMetadata(defaultLocale);

export default function DefaultLayout({ children }: { children: ReactNode }) {
  return <Document locale={defaultLocale}>{children}</Document>;
}
