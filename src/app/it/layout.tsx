import type { ReactNode } from "react";
import { Document } from "../_localized/document";
import { localizedMetadata } from "../_localized/metadata";

export { viewport } from "../_localized/metadata";

export const metadata = localizedMetadata("it");

export default function LocaleLayout({ children }: { children: ReactNode }) {
  return <Document locale="it">{children}</Document>;
}
