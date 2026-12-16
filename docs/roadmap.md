# Fit to Attach product roadmap

Help people prepare a file that meets an upload form's format, size and dimension requirements. Keep processing on the device and preserve the original. This ordering is a product hypothesis. Review it using feedback, search queries and mobile tests after each release.

| Priority           | Capability                 | What the user can do                                                                                    |
| ------------------ | -------------------------- | ------------------------------------------------------------------------------------------------------- |
| 1 · Released       | PDF to JPG or PNG          | Preview pages, select a batch, edit each image, apply a byte limit and save individual files or a ZIP.  |
| 2 · Released       | Images to PDF              | Reorder photos, choose paper size and margins, preview and save one document.                           |
| 3 · Released       | Resize to exact dimensions | Enter pixel dimensions, lock the aspect ratio and detect conflicts with the byte limit.                 |
| 4 · Released       | Compress PDF               | Reduce document size and check readability, actual bytes and retained text before saving.               |
| 5 · Released       | Merge PDFs                 | Reorder documents and pages, remove unwanted pages and export one PDF.                                  |
| 6 · In development | Remove backgrounds         | Evaluate on-device models for download cost, memory, edge quality and transparency.                     |
| 7                  | Remove EXIF and GPS        | Inspect metadata locally, remove it while preserving orientation and verify the exported file.          |
| 8                  | Blur sensitive areas       | Select areas, undo changes and flatten the result. Explain why blur is unsuitable for secure redaction. |
| 9                  | Watermarks                 | Position text or a logo, preview opacity and apply it to a batch.                                       |

## Release criteria

- Use the shared shadcn/ui controls and Lucide icons. Test keyboard, touch, narrow layouts and all six languages.
- Keep static export and local processing. Load heavy libraries on demand. Test cancellation, memory use, invalid inputs and download recovery on mobile Safari and desktop browsers.
- Verify actual format, dimensions and byte counts. Explain when constraints cannot be met. Preserve independent editing history for each image.
- Review Search Console by query, page and country for the US and European markets over comparable periods. Add localized landing pages only for distinct working tools. Avoid multiplying pages by every possible setting.

See [product behavior](product.md), [architecture](architecture.md) and [search strategy](seo.md).
