# Fit to Attach product roadmap

Help people prepare a file that meets an upload form's format, size and dimension requirements. Keep processing on the device and preserve the original. This ordering is a product hypothesis. Review it using feedback, search queries and mobile tests after each release.

| Milestone     | Capability                      | What the user can do                                                                                                                                                                         |
| ------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 - Released  | PDF to JPG or PNG               | Preview pages, select a batch, edit each image, apply a byte limit and save individual files or a ZIP.                                                                                       |
| 2 - Released  | Images to PDF                   | Reorder photos, choose paper size and margins, preview and save one document.                                                                                                                |
| 3 - Released  | Resize to exact dimensions      | Enter pixel dimensions, lock the aspect ratio and detect conflicts with the byte limit.                                                                                                      |
| 4 - Released  | Compress PDF                    | Reduce document size and check readability, actual bytes and retained text before saving.                                                                                                    |
| 5 - Released  | Merge PDFs                      | Reorder documents and pages, remove unwanted pages and export one PDF.                                                                                                                       |
| 6 - Released  | Remove backgrounds              | Remove the background on device, compare the result and save a transparent PNG.                                                                                                              |
| 7 - Released  | Remove EXIF and GPS             | Inspect metadata locally, remove it while preserving orientation and verify the exported file.                                                                                               |
| 8 - Released  | Blur sensitive areas            | Select areas, undo changes and flatten the result. Explain why blur is unsuitable for secure redaction.                                                                                      |
| 9 - Released  | Watermarks                      | Position text or a logo, preview opacity and apply it to a batch.                                                                                                                            |
| 10 - Released | Split PDF                       | Preview individual pages or ranges and save separate PDFs or one ZIP.                                                                                                                        |
| 11 - Released | Handwritten PDF signatures      | Draw, position, resize or undo a visible signature on one page and save a copy.                                                                                                              |
| 12 - Released | Organize PDF pages              | Open one PDF, reorder, rotate or remove pages, undo changes and preview the revised document before saving it.                                                                               |
| 13 - Released | ID photos                       | Crop a portrait to the required dimensions, check the framing and meet a file size limit. Show the export dimensions without promising acceptance by an issuing authority.                   |
| 14 - Released | On-device OCR                   | Choose a recognition language, extract text from a photo or scanned PDF, review it and copy or save it. Show the language download size before processing.                                   |
| 15 - Released | Installable app and offline use | Install Fit to Attach, see which tools are ready offline and continue working without a connection. Cache app assets and selected models only. Keep personal files out of the offline cache. |

## Current focus

### 17 - Mobile performance and technical SEO (in progress)

Keep the file picker in place while the page loads, including when the browser suggests a different language. Limit the JavaScript each tool loads on first visit. Verify the static HTML, canonical URLs, language links and sitemap across all six locales.

Use [mobile lab checks](seo.md#mobile-performance) for regressions. Review Core Web Vitals in Search Console when field data is available.

## Deferred

### 16 - Support the project

Revisit voluntary contributions once organic traffic is steady and a provider supports payouts in the project owner's country. Use an optional footer link, keep every tool free and load no third-party payment scripts on tool pages.

## Later research

Evaluate Ukrainian OCR language data that can emit Ґ/ґ. The bundled Ukrainian LSTM unicharset lacks both characters; do not replace Г/г mechanically. Before changing the model, compare candidates on a representative corpus including Ґ/ґ and Г/г, other languages, layouts and browser paths; measure accuracy, download size, memory and licensing, and add regression coverage.

Revisit certificate-based PDF signing and verification if users need proof of identity or document integrity. Establish the target jurisdictions, trust requirements and key handling first. Keep the handwritten signature tool separate.

## Release criteria

- Show OCR download sizes before fetching languages on demand. Check memory use with scanned PDFs on a physical iPhone.
- Use the shared shadcn/ui controls and Lucide icons. Test keyboard, touch, narrow layouts and all six languages.
- Keep static export and local processing. Load heavy libraries on demand. Check signature alignment on rotated and cropped pages. Test drag gestures, cancellation, memory use, invalid inputs and download recovery on mobile Safari and desktop browsers.
- Verify actual format, dimensions and byte counts. Explain when constraints cannot be met. Preserve independent editing history for each image.
- Review Search Console by query, page and country for the US and European markets over comparable periods. Add localized landing pages only for distinct working tools. Avoid multiplying pages by every possible setting.

See [product behavior](product.md), [architecture](architecture.md) and [search strategy](seo.md).
