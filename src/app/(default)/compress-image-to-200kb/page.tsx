import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("en", "kb200");

export default function ToolPage() {
  return <PageContent locale="en" task="kb200" />;
}
