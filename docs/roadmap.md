# Fit to Attach product roadmap

Help people prepare a file that meets an upload form's format, size and dimension requirements. Keep processing on the device and preserve the original. This ordering is a product hypothesis. Review it using feedback, search queries and mobile tests after each release.

| Priority       | Capability                      | What the user can do                                                                                                                                                                         |
| -------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 · Released   | PDF to JPG or PNG               | Preview pages, select a batch, edit each image, apply a byte limit and save individual files or a ZIP.                                                                                       |
| 2 · Released   | Images to PDF                   | Reorder photos, choose paper size and margins, preview and save one document.                                                                                                                |
| 3 · Released   | Resize to exact dimensions      | Enter pixel dimensions, lock the aspect ratio and detect conflicts with the byte limit.                                                                                                      |
| 4 · Released   | Compress PDF                    | Reduce document size and check readability, actual bytes and retained text before saving.                                                                                                    |
| 5 · Released   | Merge PDFs                      | Reorder documents and pages, remove unwanted pages and export one PDF.                                                                                                                       |
| 6 · Released   | Remove backgrounds              | Remove the background on device, compare the result and save a transparent PNG.                                                                                                              |
| 7 · Released   | Remove EXIF and GPS             | Inspect metadata locally, remove it while preserving orientation and verify the exported file.                                                                                               |
| 8 · Released   | Blur sensitive areas            | Select areas, undo changes and flatten the result. Explain why blur is unsuitable for secure redaction.                                                                                      |
| 9 · Merged     | Watermarks                      | Position text or a logo, preview opacity and apply it to a batch.                                                                                                                            |
| 10 · Merged    | Split PDF                       | Preview individual pages or ranges and save separate PDFs or one ZIP.                                                                                                                        |
| 11 · Merged    | Handwritten PDF signatures      | Draw, position, resize or undo a visible signature on one page and save a copy.                                                                                                              |
| 12 · Merged    | Organize PDF pages              | Open one PDF, reorder, rotate or remove pages, undo changes and preview the revised document before saving it.                                                                               |
| 13 · Merged    | ID photos                       | Crop a portrait to the required dimensions, check the framing and meet a file size limit. Show the export dimensions without promising acceptance by an issuing authority.                   |
| 14 · Merged    | On-device OCR                   | Choose a recognition language, extract text from a photo or scanned PDF, review it and copy or save it. Show the language download size before processing.                                   |
| 15 · In review | Installable app and offline use | Install Fit to Attach, see which tools are ready offline and continue working without a connection. Cache app assets and selected models only. Keep personal files out of the offline cache. |

## Planned next

| Priority | Capability      | What the user can do                                                                                                                                    |
| -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 16       | Buy Me a Coffee | Follow an optional footer link to support the project. Keep all tools available without payment and load no third-party donation scripts on tool pages. |

For **on-device OCR**, show download sizes before fetching recognition languages on demand. Check memory use with scanned PDFs on a physical iPhone before release.

## Later research

Revisit certificate-based PDF signing and verification if users need proof of identity or document integrity. Establish the target jurisdictions, trust requirements and key handling first. Keep the handwritten signature tool separate.

## Release criteria

- Use the shared shadcn/ui controls and Lucide icons. Test keyboard, touch, narrow layouts and all six languages.
- Keep static export and local processing. Load heavy libraries on demand. Check signature alignment on rotated and cropped pages. Test drag gestures, cancellation, memory use, invalid inputs and download recovery on mobile Safari and desktop browsers.
- Verify actual format, dimensions and byte counts. Explain when constraints cannot be met. Preserve independent editing history for each image.
- Review Search Console by query, page and country for the US and European markets over comparable periods. Add localized landing pages only for distinct working tools. Avoid multiplying pages by every possible setting.

See [product behavior](product.md), [architecture](architecture.md) and [search strategy](seo.md).
