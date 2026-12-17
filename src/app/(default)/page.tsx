import { defaultLocale } from "../_localized/locales";
import { PageContent } from "../_localized/page-content";
import { siteName, siteSeo } from "../_localized/seo";

export default function HomePage() {
  const { indexable, languages } = siteSeo();

  return (
    <>
      {indexable && languages && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": languages[defaultLocale] + "#website",
              name: siteName,
              alternateName: [
                "FitToAttach",
                new URL(languages[defaultLocale]).hostname,
              ],
              url: languages[defaultLocale],
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <PageContent locale={defaultLocale} />
    </>
  );
}
