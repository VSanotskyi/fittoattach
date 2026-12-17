import { organizerLabels } from "../../_localized/organize-copy";
import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { MergeTool } from "../../_localized/merge-tool";

const locale = "uk";
export const metadata = localizedMetadata(locale, "organize-pdf");

export default function Page() {
  return (
    <ToolLayout locale={locale} task="organize-pdf">
      {(props) => <MergeTool {...props} organize={organizerLabels(locale)} />}
    </ToolLayout>
  );
}
