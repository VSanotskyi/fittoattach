import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("en", "compress");

export default function ToolPage() {
  return <PageContent locale="en" task="compress" />;
}
