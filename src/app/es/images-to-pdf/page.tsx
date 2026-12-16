import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { ImagesTool } from "../../_localized/images-tool";

const locale = "es";
export const metadata = localizedMetadata(locale, "images-to-pdf");

export default function Page() {
  return (
    <ToolLayout locale={locale} task="images-to-pdf">
      {(props) => <ImagesTool {...props} />}
    </ToolLayout>
  );
}
