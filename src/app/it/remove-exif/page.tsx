import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { PhotoExportTool } from "../../_localized/photo-export-tool";

const locale = "it";
export const metadata = localizedMetadata(locale, "remove-exif");

export default function Page() {
  return (
    <ToolLayout locale={locale} task="remove-exif">
      {(props) => <PhotoExportTool {...props} privacy />}
    </ToolLayout>
  );
}
