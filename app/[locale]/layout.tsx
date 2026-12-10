import { notFound } from "next/navigation";
import { Document } from "../_localized/document";
import {
  defaultLocale,
  isLocale,
  supportedLocales,
} from "../_localized/locales";
import { localizedMetadata } from "../_localized/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return supportedLocales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === defaultLocale) notFound();
  return localizedMetadata(locale);
}

export default async function LocalizedLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === defaultLocale) notFound();
  return <Document locale={locale}>{children}</Document>;
}
