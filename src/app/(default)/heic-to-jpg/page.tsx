import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("en", "heic");

export default function ToolPage() {
  return <PageContent locale="en" task="heic" />;
}
