import { defaultLocale } from "../_localized/locales";
import { PageContent } from "../_localized/page-content";

export default function HomePage() {
  return <PageContent locale={defaultLocale} />;
}
