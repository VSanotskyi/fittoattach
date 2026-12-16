import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("de", "remove-background");

export default function Page() {
  return <PageContent locale="de" task="remove-background" />;
}
