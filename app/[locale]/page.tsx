import { notFound } from "next/navigation";
import { isLocale } from "../_localized/locales";
import { PageContent } from "../_localized/page-content";

export default async function LocalizedPage({
  params,
}: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PageContent locale={locale} />;
}
