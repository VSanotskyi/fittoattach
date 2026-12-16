import { pdfActions } from "../../_localized/pdf-actions-copy";
import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { PdfActionTool } from "../../_localized/pdf-action-tool";

const locale = "it";
export const metadata = localizedMetadata(locale, "split-pdf");

export default function Page() {
  return (
    <ToolLayout locale={locale} task="split-pdf">
      {(props) => (
        <PdfActionTool {...props} task="split-pdf" copy={pdfActions[locale]} />
      )}
    </ToolLayout>
  );
}
