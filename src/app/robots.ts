import type { MetadataRoute } from "next";
import { siteSeo } from "./_localized/seo";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const { origin, indexable } = siteSeo();

  return {
    // Crawlers need to read the page to see its noindex directive.
    rules: { userAgent: "*", allow: "/" },
    sitemap: indexable ? origin + "/sitemap.xml" : undefined,
  };
}
