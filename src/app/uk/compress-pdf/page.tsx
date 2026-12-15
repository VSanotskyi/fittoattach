import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("uk", "compress-pdf");

export default function Page() {
  return <PageContent locale="uk" task="compress-pdf" />;
}
