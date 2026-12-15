import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("it", "compress-pdf");

export default function Page() {
  return <PageContent locale="it" task="compress-pdf" />;
}
