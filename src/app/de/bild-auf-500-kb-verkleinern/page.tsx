import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("de", "compress");

export default function ToolPage() {
  return <PageContent locale="de" task="compress" />;
}
