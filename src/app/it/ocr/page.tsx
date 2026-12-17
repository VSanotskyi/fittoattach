import { ocrCopy } from "../../_localized/ocr-copy";
import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { OcrTool } from "../../_localized/ocr-tool";

const locale = "it";
export const metadata = localizedMetadata(locale, "ocr");
export default function Page() {
  return (
    <ToolLayout locale={locale} task="ocr">
      {(props) => <OcrTool {...props} copy={ocrCopy[locale]} />}
    </ToolLayout>
  );
}
