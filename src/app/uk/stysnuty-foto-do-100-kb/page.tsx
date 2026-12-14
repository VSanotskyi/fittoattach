import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("uk", "kb100");

export default function ToolPage() {
  return <PageContent locale="uk" task="kb100" />;
}
