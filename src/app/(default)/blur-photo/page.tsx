import { localizedMetadata } from "../../_localized/metadata";
import { ToolLayout } from "../../_localized/tool-layout";
import { BlurTool } from "../../_localized/blur-tool";

const locale = "en";
export const metadata = localizedMetadata(locale, "blur-photo");

export default function Page() {
  return (
    <ToolLayout locale={locale} task="blur-photo">
      {(props) => <BlurTool {...props} />}
    </ToolLayout>
  );
}
