import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("fr", "heic");

export default function ToolPage() {
  return <PageContent locale="fr" task="heic" />;
}
