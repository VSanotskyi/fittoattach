import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("fr", "compress-pdf");

export default function Page() {
  return <PageContent locale="fr" task="compress-pdf" />;
}
