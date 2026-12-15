import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("de", "images-to-pdf");

export default function Page() {
  return <PageContent locale="de" task="images-to-pdf" />;
}
