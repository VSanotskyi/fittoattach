import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("fr", "images-to-pdf");

export default function Page() {
  return <PageContent locale="fr" task="images-to-pdf" />;
}
