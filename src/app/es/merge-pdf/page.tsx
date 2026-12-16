import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("es", "merge-pdf");

export default function Page() {
  return <PageContent locale="es" task="merge-pdf" />;
}
