# Fit to Attach: SEO

Organic search is the first product priority. Use this order when deciding what to build:

1. **Search intent.** Start with the person whose form rejects a photo because of its size or format. Prioritize searches that lead to a useful, working tool.
2. **Localized content.** One distinct task per page. Use natural titles, headings, descriptions, and instructions in each language. State only formats and limits the tool actually supports.
3. **Indexability.** Keep static HTML, stable URLs, matching canonical and reciprocal hreflang (including x-default), and crawlable language links. Ship a sitemap and robots configuration for production. Keep test deployments and the unfinished scaffold out of the index.
4. **Measurement.** After launch, verify the site in Google Search Console. Compare queries, impressions, and clicks by page and country. Refine the tool or content using those results.

**Performance comes next and remains a release requirement.** Keep file processing local, limit JavaScript, and validate mobile responsiveness and layout stability. Monitor LCP, INP, and CLS when real-user data becomes available.

## Mobile performance

On the English home page, the browser can offer a different language before the first paint. Keep the file picker in the same position through hydration, including when the two language controls wrap onto separate lines. Visitors who dismissed the suggestion should see no empty space. The URL determines the page language.

- After `pnpm build`, run `pnpm exec playwright test tests/e2e/localization.spec.ts tests/e2e/export-links.spec.ts tests/e2e/static-seo.spec.ts`. These tests delay or block JavaScript to check the initial layout, localized controls and crawlable links. Repeat the SEO checks with the [indexable build](../README.md#tests-and-ci).
- For a cold load, compare three runs with an empty browser cache, the same network and CPU settings, and the same compression. Check `/` with `uk-UA` at 320 px and `de-DE` at 390 px. Compare with `en-US` and the localized home page. Include the 200 KB, PDF, resize and OCR tools. Count all JavaScript requested before input, including preloads.
- Record layout shifts, largest contentful paint and the response to opening the language menu. A single interaction is a lab diagnostic. Assess field INP in Search Console once enough visits are available. The [Core Web Vitals targets](https://web.dev/articles/vitals) at the 75th percentile are LCP at most 2.5 s, INP at most 200 ms and CLS at most 0.1. Check mobile and desktop separately.

### Home page lab results

On 2026-12-18 we compared the default static export of `fa5b6bf` with the changes for milestone 17. We used Chromium 156.0.8078.79 with a 4x CPU slowdown, 120 ms latency, a 1.6 Mbps download limit and three cold loads per case. Each run produced the same picker displacement and initial CLS.

| Browser locale | Viewport (CSS px) | Picker shift before | Picker shift after | CLS before | CLS after |
| -------------- | ----------------- | ------------------- | ------------------ | ---------- | --------- |
| uk-UA          | 320 x 844         | 116 px              | 0 px               | 0.064      | 0         |
| de-DE          | 390 x 844         | 64 px               | 0 px               | 0.042      | 0         |
| en-US          | 390 x 844         | 0 px                | 0 px               | 0          | 0         |

Splitting the PDF import and resize controls reduced initial JavaScript on `/` from 229,211 to 225,825 bytes with gzip. The browser requested one additional script. Rendering the language options in advance increased the compressed HTML from 16,252 to 16,861 bytes. These are local measurements. Check field performance separately after release.

## Search intent and keyword map

Public search results checked on 2026-12-11 show that tools already target a 2 MB limit in all six languages. These are search formulations and examples of competing pages, not verified monthly search volumes, Google rank positions, or a ranking of countries. The precise upload limit is a closer match to this product than broad image-compression terms.

| Locale | Primary intent                | Secondary conversion intent | Example of a competing page                                                   |
| ------ | ----------------------------- | --------------------------- | ----------------------------------------------------------------------------- |
| EN     | compress image to 2 MB        | convert HEIC to JPG         | [ImageToast](https://imagetoast.com/compress-image-to-2mb)                    |
| DE     | Bild auf 2 MB verkleinern     | HEIC in JPG umwandeln       | [FileFits](https://filefits.com/de/bild-verkleinern-2mb)                      |
| FR     | compresser une image à 2 Mo   | convertir HEIC en JPG       | [oMyImage](https://omyimage.com/fr/compresser-image-2mo)                      |
| IT     | comprimere un’immagine a 2 MB | convertire HEIC in JPG      | [MAXScanner](https://maxscanner.app/it/image-tools/compress-image-to-2mb/)    |
| ES     | comprimir imagen a 2 MB       | convertir HEIC a JPG        | [AmiIMG](https://amiimg.com/es/compress-to-2mb/)                              |
| UK     | стиснути фото до 2 МБ         | конвертувати HEIC у JPG     | [FreeAllOnlineTools](https://freeallonlinetools.com/uk/image-compressor/2mb/) |

Target the exact-limit task on the localized home pages and mention HEIC-to-JPG naturally where it helps. A dedicated conversion page is only justified if it has a distinct workflow or useful guidance. Do not add near-duplicate routes or meta keywords. For prelaunch volume comparisons, use [Google Keyword Planner](https://support.google.com/google-ads/answer/7337243) with the same date window and explicit market per locale; do not treat [Google Trends](https://support.google.com/trends/answer/4365533) as monthly search counts.

## Dedicated tool pages

The home page keeps its 2 MB default. Each locale also has compression pages for 100 KB, 200 KB, 500 KB and 1 MB and conversion pages for HEIC, PNG and WebP with JPEG selected and a 5 MB starting limit. Keep language links within the same task. Related tool links switch tasks within the current language. Each FAQ topic for a photo task includes a worked example and a contextual link to another task in the same language. All 48 URLs were live on 2026-12-14.

Google Autocomplete samples on 2026-12-14 used language and country parameters. Examples below are suggested completions, not monthly search counts or site rankings. A regional parameter does not reproduce a local user's exact results.

| Market and language | Size query                       | Conversion query              |
| ------------------- | -------------------------------- | ----------------------------- |
| US English          | compress image to 500kb          | heic to jpg converter         |
| UK English          | reduce photo size to 500kb       | convert heic to jpg on iphone |
| Germany             | bild auf 500kb verkleinern       | heic in jpg umwandeln         |
| France              | compresser image 500 ko          | convertir heic en jpg         |
| Italy               | comprimere foto a 500 kb         | convertire heic in jpg        |
| Spain               | comprimir imagen a 500 kb        | convertir heic a jpg          |
| Ukraine             | стиснути фото до 500 кб          | heic в jpg онлайн             |
| US Spanish          | comprimir foto a menos de 500 kb | heic a jpg online             |

The size pages distinguish a byte limit from pixel dimensions and explain strict limits. The conversion pages cover choosing an original on a phone or computer, saving an actual JPEG, and avoiding repeated lossy compression. The images-to-PDF tool combines photos into a document. The PDF-to-image converter saves selected pages as individual images or a ZIP. Keep the existing routes focused on their original tasks. Reserve exact pixel dimensions for the resize tool. Avoid claims of lossless JPEG.

The six localized resize pages cover pixel dimensions and percentage scaling. Link from photo tools to the local resizer and from the resizer to the matching Q&A section. Keep the 600 × 600 px and 200 KB example on the tool page. A dimension is not a guarantee that the output will fit a byte limit.

After release, filter Search Console by URLs ending in `/resize-image/`. Compare impressions, clicks and CTR by query and country for the US and individual European markets over equal 28-day periods. Separate pixel queries from compression queries before changing titles. Treat example dimensions as hypotheses until impressions confirm demand.

The six localized /ocr/ pages cover extracting editable text from a photo or scanned PDF. Keep the recognition language independent of the page language and link to the same tool across locales. Do not generate separate pages for language pairs.

## Measuring reach in Europe and the United States

Prioritize Europe. Track Germany, Austria and Switzerland for German, France and Belgium for French, Italy for Italian, Spain for Spanish, Ukraine for Ukrainian, and the United Kingdom and Ireland for English. Check both French and German in Switzerland. Track the United States separately for English and Spanish. These are starting markets for analysis. Keep every language available worldwide.

In Search Console, filter Web Search by country and landing page separately. A language path alone cannot identify the visitor’s country. Use the following workflow for each release.

1. Record the publication date, first confirmed recrawl and previous title and description. Keep private query exports outside Git.
2. Review weekly impressions and clicks for each locale. Group local variants of each size limit and source format separately. Compare countries within the same device category.
3. When enough data is available, compare equal 28-day periods before publication and after recrawl. Check CTR at similar average positions for the same queries. If impressions are sparse, keep collecting data before revising the snippet.
4. Keep language-only hreflang and the English fallback until regional pages offer distinct value. Avoid country-specific copies of the same tool.

## Brand visibility

Use “Fit to Attach” consistently in the header, page titles and Open Graph metadata. The indexable root page provides a single WebSite object with “FitToAttach” and the canonical hostname as alternative names. [Google’s site name guidance](https://developers.google.com/search/docs/appearance/site-names) covers the label shown above a result. Google chooses that label automatically. This markup cannot guarantee rankings.

Each indexable tool page also describes the free browser tool with a [WebApplication](https://schema.org/WebApplication) JSON-LD object. Its name, description, language and URL follow the page’s H1, meta description, HTML language and canonical URL. Each tool links to the root `#website` entity and uses its localized social card as the image. FAQ pages omit the application object. Preview builds omit both types of structured data.

### Social previews

Open Graph uses a language and territory for each locale and lists the five other translations in `og:locale:alternate`. Keep these social tags separate from language-only hreflang links.

The static build generates a 1200 × 630 PNG for every locale and destination under `out/social/`. Each card uses the localized H1, the brand mark and a tool label. A valid HTTPS `SITE_URL` enables absolute Open Graph and Twitter image URLs. Keep preview indexing disabled. The images are metadata only and do not need entries in the page sitemap.

When changing headings or the card layout, review long translations and Cyrillic text. Run `pnpm exec playwright test tests/e2e/export-links.spec.ts` with the same environment as the build to verify image URLs, alternative text, format and decoded dimensions.

After Google recrawls the root page, filter Search Console web queries using the custom regular expression `(?i)fit[ -]*to[ -]*attach`. Compare branded impressions and clicks by country with the previous period. Inspect the Pages tab for the landing URLs. Record an empty query table as insufficient evidence because [Search Console omits anonymized queries](https://support.google.com/webmasters/answer/7576553). A `site:` result alone cannot establish visibility for a brand query.

## English photo limits

Track `/compress-image-to-200kb/` and `/compress-image-to-500kb/` separately. The description, introduction and FAQ explain the JPEG default, per-file limits and how to meet a strict cutoff. Keep titles, H1s, routes and links stable during this test. Track “200 kb convert”, “convert jpg to 500kb” and “image compressor to 500kb” separately. Record publication and the first subsequent crawl before comparing periods.

## Localized search tests

The 2026-12-16 OpenSEO keyword research informed four changes to existing pages. Keep the same canonical URL for variants of each query.

| Market  | Query                             | Change to evaluate                                                                     |
| ------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| Ukraine | стиснути фото до 1 мб             | Explain the preset for application forms and show the measured portrait example.       |
| Ukraine | стиснути пдф, зменшити розмір пдф | Explain the local workflow and what to try when compression does not reduce file size. |
| Germany | heic in jpg umwandeln             | Explain batch conversion, the per-photo limit and individual downloads.                |
| France  | pdf en png                        | Lead the search title with PNG and explain how to switch from the JPG default.         |

Record the actual deployment and Google recrawl dates for each URL. In Search Console, compare 28 days before deployment with 28 days after recrawl, filtering by page, country and device. Check impressions and clicks first. Compare CTR only for the same query at similar positions and with enough impressions. Track French “pdf en jpg” separately to catch any loss of visibility. Keep estimated market search volumes separate from site impressions.

## Measured examples

The FAQ pages show one browser result per photo task. We used Chromium 159.0.8154.6 on 2026-12-14 with the default JPEG output and each page’s initial limit. To reproduce the measurements, use the fixtures in `tests/e2e/photo-tool.spec.ts` with the exported site.

- Use `portrait` (an EXIF-oriented synthetic JPEG) for the home page and all four smaller size limits.
- Use `png` with white background confirmation, `largeWebp` and `tests/fixtures/synthetic.heic` on the corresponding conversion pages.
- Read the input and output byte counts from the files and the output dimensions from the decoded JPEG. The small PNG and HEIC samples grow after conversion. Browser versions, image content and output settings can change the results.

Recheck the numbers in `guide-example.tsx` after encoder or preset changes. Keep the examples in static HTML and never include user files.

## Sitemap dates

Keep `contentDates` in `src/app/sitemap.ts` aligned with the last significant public change to each page. Use the publication day in YYYY-MM-DD format. Update affected translations for substantive changes to the tool or its instructions. Leave dates unchanged for rebuilds, infrastructure changes, and typo fixes. If release timing changes, correct the dates before publishing. [Google uses accurate lastmod values as a crawl signal](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

## Release checklist

1. Build with the real HTTPS origin in `SITE_URL` and `SITE_INDEXABLE=true` only for production. Preview builds emit `noindex` and do not advertise their empty sitemap. Crawlers must be allowed to read the directive; use access protection if a preview should be private.
2. Verify all 138 HTML pages have self-canonical URLs and reciprocal hreflang; verify `robots.txt` points to the production `sitemap.xml` listing all 138 canonical URLs. Check that the production pages do not emit `noindex`.
3. At the DNS provider, remove any parking or forwarding service for `www` and route both hosts through Cloudflare with valid TLS certificates. In Cloudflare Single Redirects, match `(http.host eq "www.fittoattach.com") or (http.host eq "fittoattach.com" and not ssl)`. Return a 301 to `concat("https://fittoattach.com", http.request.uri.path)` with query preservation enabled. Check that both `http://fittoattach.com/uk/?ref=test` and `https://www.fittoattach.com/uk/?ref=test` redirect directly to `https://fittoattach.com/uk/?ref=test` and the destination responds with 200. These zone settings are independent of the static export.
4. Verify the live property in [Search Console](https://search.google.com/search-console/about), submit the sitemap, and inspect the home page and each translation. After data accumulates, compare impressions, clicks, and actual queries by locale and country. Use that evidence to decide which workflows need refinement.
5. Check each locale's `/app-assets/{locale}.webmanifest` on the public host. Expect HTTP 200, `application/manifest+json`, and a start URL pointing to that locale's home page. The app ID and scope stay at `/` across languages. Run `pnpm exec playwright test tests/e2e/offline.spec.ts` against the export for Chromium installability, icon and offline checks. Verify installation and launch on physical devices separately.

References: [Google meta tags](https://developers.google.com/search/docs/crawling-indexing/special-tags), [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions), [useful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals).

## Additional query research (2026-12-14)

Google Autocomplete suggested JPG or JPEG for both PNG and WebP in all 13 country and language samples when only the source format and a local preposition were supplied. The table counts samples with at least one matching suggestion before entering the size or target format.

| Topic       | US (en, es) | Europe (11 samples) |
| ----------- | ----------- | ------------------- |
| 100 KB      | 2/2         | 4/11                |
| 200 KB      | 1/2         | 2/11                |
| 1 MB        | 2/2         | 6/11                |
| PNG to JPG  | 2/2         | 11/11               |
| WebP to JPG | 2/2         | 11/11               |

European samples used GB and IE (en), DE, AT and CH (de), FR, BE and CH (fr), IT (it), ES (es) and UA (uk). Size prompts were “compress image to”, “comprimir imagen a”, “bild auf”, “compresser image”, “comprimere foto” and “стиснути фото до”. Results depend on prompt specificity, especially the ambiguous German prefix. These counts cannot estimate monthly searches or relative traffic. After deployment, compare Search Console impressions, clicks and CTR by country and page over equal 28-day periods. Check whether the new pages attract distinct queries from the existing 500 KB and 2 MB pages.

## Bing and IndexNow

Verify fittoattach.com in [Bing Webmaster Tools](https://www.bing.com/webmasters/) and submit https://fittoattach.com/sitemap.xml once. Check the discovery report separately from Google Search Console.

The IndexNow action on main reads the live sitemap daily at 05:17 UTC. It selects entries dated the previous UTC day. Update only the relevant content dates in `src/app/sitemap.ts` for significant published changes. No entries means no submission. Removed pages and multiple edits within a day are not tracked individually. Keep Cloudflare Crawler Hints off if using this action to avoid duplicate notifications.

Preview a batch with `node scripts/indexnow.mjs --date=2026-12-15`, replacing the date with the release date. For a missed run or a late deployment, use Actions → IndexNow → Run workflow on main with that date after checking the live sitemap. Avoid resending a successful batch. The public root key file must match before submission. No account credentials are needed.

[Protocol documentation](https://www.indexnow.org/documentation) describes HTTP 200 (received) and 202 (key validation pending). Neither guarantees indexing. Google discovery still relies on crawlable links and the sitemap.

## Help navigation

Each locale has a static FAQ page (for example, /faq/ and /uk/faq/). Before selection, each tool shows short instructions, three to five related tools and one practical answer with a link to the localized FAQ. During editing those sections disappear and a contextual link points to the photo task or PDF section of the localized FAQ. The 200 KB and 500 KB pages and the Ukrainian 1 MB page also show one measured example from the FAQ data below the tool. Keep the full question list in the FAQ. Topic fragments share the page canonical. Language navigation stays within the FAQ group and the sitemap includes the six FAQ URLs.

On each home page, separate file size and dimension links from format conversion. Keep direct HTML links to the local HEIC, PNG and WebP to JPG converters, PDF to JPG or PNG, and photos to PDF. Use the destination headings as link text. Hide both groups during editing to protect the current batch.

The PDF section on each home page links to compression, page organization, merging, splitting, signing and OCR. Together with the two converters, all eight destinations must be reachable from the main content in one click without JavaScript. The two converters, PDF compression and page organization each include a localized example below their steps. Hide these links and examples once editing starts.

After deployment, check the production monitor for sitemap omissions and confirm when Google next reads the sitemap. Inspect each localized URL in Search Console. For unknown URLs, verify the live canonical and incoming links. For pages already crawled, check Google's selected canonical and the rendered content before changing the page. Record the first recrawl separately from the first confirmed index entry.

Check the six PDF converter URLs separately in Search Console after deployment. Record the first crawl of each updated home page and whether Google chose the expected canonical for each converter. Compare impressions for PDF to PNG and PDF to JPG queries in the same market and device category over equal periods. Keep existing search titles and descriptions stable during this change.

The localized home titles and H1s target the 2 MB limit. Keep the strict 1.9 MB shortcut in the home description. Keep related links within the same workflow. The sidebar and FAQ connect photo and PDF tools. The PDF title names both image formats. The FAQ explains which format to choose for photos or small print. The FAQ links directly to the importer and explains how to crop an imported page. The exported file is an image. The original PDF stays unchanged.

The header links to separate photo and PDF pages in the current language. Each localized PDF converter (for example, /pdf/ or /uk/pdf/) has a canonical URL and reciprocal language links. Old photo links ending in #pdf open the localized PDF page. The FAQ keeps its own #pdf topic. Help opens separately from the editor so navigating to it keeps the current batch in memory.

The `split-pdf/` pages cover extracting pages and creating separate PDFs by range. The `sign-pdf/` pages explain how to draw a handwritten signature and its verification limits. Each tool has one canonical page per language. Use `organize-pdf/` for changing the order or rotation of pages in one document. Link related PDF workflows within each locale and keep page numbers and signature settings out of URLs.

Use `id-photo/` for portrait framing and pixel requirements. Link to the general resize tool for other images. Keep the presets on the same canonical page. Explain the issuer’s role in acceptance and avoid claims that a photo meets every requirement.

Each locale has one images-to-PDF page at its local `images-to-pdf/` path. It covers combining JPG, PNG and HEIC images, page order, paper sizes and total file size. Keep these options on one canonical URL. Compare impressions, clicks and CTR by page, country and query after launch.

The two converters link directly to the reverse workflow before file selection. Keep the PDF FAQ focused on practical decisions such as automatic orientation, margins and the difference between a 2 MB maximum and a strict under-2-MB upload rule.
