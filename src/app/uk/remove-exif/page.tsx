import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("uk", "remove-exif");

export default function Page() {
  return <PageContent locale="uk" task="remove-exif" />;
}
