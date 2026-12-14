import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("it", "png");

export default function ToolPage() {
  return <PageContent locale="it" task="png" />;
}
