import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("fr", "resize-image");

export default function Page() {
  return <PageContent locale="fr" task="resize-image" />;
}
