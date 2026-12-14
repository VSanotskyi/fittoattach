import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("uk", "compress");

export default function ToolPage() {
  return <PageContent locale="uk" task="compress" />;
}
