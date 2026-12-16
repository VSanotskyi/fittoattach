import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("de", "watermark-photo");

export default function Page() {
  return <PageContent locale="de" task="watermark-photo" />;
}
