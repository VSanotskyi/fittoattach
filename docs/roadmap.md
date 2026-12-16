# Fit to Attach product roadmap

Help people prepare a file that meets an upload form's format, size and dimension requirements. Keep processing on the device and preserve the original. This ordering is a product hypothesis. Review it using feedback, search queries and mobile tests after each release.

| Priority           | Capability                 | What the user can do                                                                                    |
| ------------------ | -------------------------- | ------------------------------------------------------------------------------------------------------- |
| 1 · Released       | PDF to JPG or PNG          | Preview pages, select a batch, edit each image, apply a byte limit and save individual files or a ZIP.  |
| 2 · Released       | Images to PDF              | Reorder photos, choose paper size and margins, preview and save one document.                           |
| 3 · Released       | Resize to exact dimensions | Enter pixel dimensions, lock the aspect ratio and detect conflicts with the byte limit.                 |
| 4 · Released       | Compress PDF               | Reduce document size and check readability, actual bytes and retained text before saving.               |
| 5 · Released       | Merge PDFs                 | Reorder documents and pages, remove unwanted pages and export one PDF.                                  |
| 6 · Released       | Remove backgrounds         | Remove the background on device, compare the result and save a transparent PNG.                         |
| 7 · Released       | Remove EXIF and GPS        | Inspect metadata locally, remove it while preserving orientation and verify the exported file.          |
| 8 · In development | Blur sensitive areas       | Select areas, undo changes and flatten the result. Explain why blur is unsuitable for secure redaction. |
| 9                  | Watermarks                 | Position text or a logo, preview opacity and apply it to a batch.                                       |

## Planned after watermarks

| Priority | Capability                      | What the user can do                                                                                                                                                                         |
| -------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10       | Split PDF                       | Choose page ranges or individual pages, preview the output groups and save separate PDFs individually or as a ZIP.                                                                           |
| 11       | Handwritten PDF signatures      | Draw a signature with a finger, stylus or mouse. Position and resize it on a page, undo the placement and save a copy. Explain that the drawing provides no cryptographic verification.      |
| 12       | Organize PDF pages              | Open one PDF, reorder, rotate or remove pages, undo changes and preview the revised document before saving it.                                                                               |
| 13       | ID photos                       | Crop a portrait to the required dimensions, check the framing and meet a file size limit. Show the export dimensions without promising acceptance by an issuing authority.                   |
| 14       | On-device OCR                   | Choose a recognition language, extract text from a photo or scanned PDF, review it and copy or save it. Show the language download size before processing.                                   |
| 15       | Installable app and offline use | Install Fit to Attach, see which tools are ready offline and continue working without a connection. Cache app assets and selected models only. Keep personal files out of the offline cache. |
| 16       | Buy Me a Coffee                 | Follow an optional footer link to support the project. Keep all tools available without payment and load no third-party donation scripts on tool pages.                                      |

Start with **Split PDF**. Reuse the PDF thumbnails and preview controls. Check that every exported range contains the intended pages in order and preserves selectable text. Test invalid ranges, cancellation and recovery on mobile Safari before release.

## Release criteria

- Use the shared shadcn/ui controls and Lucide icons. Test keyboard, touch, narrow layouts and all six languages.
- Keep static export and local processing. Load heavy libraries on demand. Test cancellation, memory use, invalid inputs and download recovery on mobile Safari and desktop browsers.
- Verify actual format, dimensions and byte counts. Explain when constraints cannot be met. Preserve independent editing history for each image.
- Review Search Console by query, page and country for the US and European markets over comparable periods. Add localized landing pages only for distinct working tools. Avoid multiplying pages by every possible setting.

See [product behavior](product.md), [architecture](architecture.md) and [search strategy](seo.md).
