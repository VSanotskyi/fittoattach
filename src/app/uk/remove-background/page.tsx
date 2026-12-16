import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { PhotoExportTool } from "../../_localized/photo-export-tool";

const locale = "uk";
export const metadata = localizedMetadata(locale, "remove-background");

export default function Page() {
  return (
    <ToolLayout locale={locale} task="remove-background">
      {(props) => <PhotoExportTool {...props} privacy={false} />}
    </ToolLayout>
  );
}
