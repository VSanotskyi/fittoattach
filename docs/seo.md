# Fit to Attach: SEO

Organic search is the first product priority. Use this order when deciding what to build:

1. **Search intent.** Start with the person whose form rejects a photo because of its size or format. Prioritize searches that lead to a useful, working tool.
2. **Localized content.** One distinct task per page. Use natural titles, headings, descriptions, and instructions in each language. State only formats and limits the tool actually supports.
3. **Indexability.** Keep static HTML, stable URLs, matching canonical and reciprocal hreflang (including x-default), and crawlable language links. Add a sitemap and robots configuration before launch. Keep test deployments and the unfinished scaffold out of the index.
4. **Measurement.** After launch, verify the site in Google Search Console. Compare queries, impressions, and clicks by page and country. Refine the tool or content using those results.

**Performance comes next and remains a release requirement.** Keep file processing local, limit JavaScript, and validate mobile responsiveness and layout stability. Monitor LCP, INP, and CLS when real-user data becomes available.

## Keyword map

| Locale | Broad query                 | First specific query        |
| ------ | --------------------------- | --------------------------- |
| EN     | reduce image file size      | compress photo to 2 MB      |
| DE     | Bild verkleinern            | Foto auf 2 MB verkleinern   |
| FR     | compresser une image        | compresser une photo à 2 Mo |
| IT     | ridurre il peso di una foto | ridurre una foto a 2 MB     |
| ES     | comprimir imagen            | comprimir una foto a 2 MB   |
| UK     | зменшити розмір фото        | стиснути фото до 2 МБ       |

These are candidate queries, not verified volumes or a ranking of countries. Start with the localized home pages. Add a dedicated 2 MB page only if it offers a distinct workflow, such as a preset limit and relevant guidance. Do not generate duplicate pages for minor query variations or add `meta keywords`; Google does not use that tag.

Before publishing, confirm the tool matches the copy, set the real HTTPS `SITE_URL`, and check the canonical and hreflang tags in the exported HTML. Validate the live sitemap, robots rules, and crawlable URLs before submitting it.

References: [Google meta tags](https://developers.google.com/search/docs/crawling-indexing/special-tags), [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions), [useful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals).
