import { idPhotoCopy } from "../../_localized/id-photo-copy";
import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { IdPhotoTool } from "../../_localized/id-photo-tool";

const locale = "es";
export const metadata = localizedMetadata(locale, "id-photo");
export default function Page() {
  return (
    <ToolLayout locale={locale} task="id-photo">
      {(props) => <IdPhotoTool {...props} copy={idPhotoCopy[locale]} />}
    </ToolLayout>
  );
}
