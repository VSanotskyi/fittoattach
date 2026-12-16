import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { CompressTool } from "../../_localized/compress-tool";

const locale = "de";
export const metadata = localizedMetadata(locale, "compress-pdf");

export default function Page() {
  return (
    <ToolLayout locale={locale} task="compress-pdf">
      {(props) => <CompressTool {...props} />}
    </ToolLayout>
  );
}
