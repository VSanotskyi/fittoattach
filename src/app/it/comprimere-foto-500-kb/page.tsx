import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("it", "compress");

export default function ToolPage() {
  return <PageContent locale="it" task="compress" />;
}
