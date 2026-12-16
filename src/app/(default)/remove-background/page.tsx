import { localizedMetadata } from "../../_localized/metadata";
import { PageContent } from "../../_localized/page-content";

export const metadata = localizedMetadata("en", "remove-background");

export default function Page() {
  return <PageContent locale="en" task="remove-background" />;
}
