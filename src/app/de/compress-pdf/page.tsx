import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("de", "compress-pdf");

export default function Page() {
  return <PageContent locale="de" task="compress-pdf" />;
}
