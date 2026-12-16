import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("it", "remove-background");

export default function Page() {
  return <PageContent locale="it" task="remove-background" />;
}
