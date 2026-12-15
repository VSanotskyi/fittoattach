import { localizedMetadata } from "../../_localized/metadata";
import { FaqPage } from "../../_localized/faq-page";

export const metadata = localizedMetadata("de", "faq");

export default function Page() {
  return <FaqPage locale="de" />;
}
