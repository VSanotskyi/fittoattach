import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("en", "images-to-pdf");

export default function Page() {
  return <PageContent locale="en" task="images-to-pdf" />;
}
