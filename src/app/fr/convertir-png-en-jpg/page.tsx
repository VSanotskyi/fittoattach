import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("fr", "png");

export default function ToolPage() {
  return <PageContent locale="fr" task="png" />;
}
