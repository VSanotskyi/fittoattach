import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("de", "resize-image");

export default function Page() {
  return <PageContent locale="de" task="resize-image" />;
}
