import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("es", "png");

export default function ToolPage() {
  return <PageContent locale="es" task="png" />;
}
