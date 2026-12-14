import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("uk", "webp");

export default function ToolPage() {
  return <PageContent locale="uk" task="webp" />;
}
