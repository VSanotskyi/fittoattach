import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("uk", "png");

export default function ToolPage() {
  return <PageContent locale="uk" task="png" />;
}
