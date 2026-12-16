import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { MergeTool } from "../../_localized/merge-tool";

const locale = "es";
export const metadata = localizedMetadata(locale, "merge-pdf");

export default function Page() {
  return (
    <ToolLayout locale={locale} task="merge-pdf">
      {(props) => <MergeTool {...props} />}
    </ToolLayout>
  );
}
