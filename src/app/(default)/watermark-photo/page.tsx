import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { WatermarkTool } from "../../_localized/watermark-tool";

const locale = "en";
export const metadata = localizedMetadata(locale, "watermark-photo");

export default function Page() {
  return (
    <ToolLayout locale={locale} task="watermark-photo">
      {(props) => <WatermarkTool {...props} />}
    </ToolLayout>
  );
}
