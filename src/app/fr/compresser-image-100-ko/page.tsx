import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("fr", "kb100");

export default function ToolPage() {
  return <PageContent locale="fr" task="kb100" />;
}
