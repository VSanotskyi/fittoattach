# Fit to Attach: architecture

## Current state

One Next.js App Router application using TypeScript and Tailwind. Cloudflare Workers serves the static export in `out/` using Wrangler's static assets configuration. Node.js is used for development and builds, not to process photos. There is no API, database, server-side file storage or account system.

- [src/app/(default)/](../src/app/%28default%29/) serves English at `/`.
- The static routes [de](../src/app/de/), [fr](../src/app/fr/), [it](../src/app/it/), [es](../src/app/es/), and [uk](../src/app/uk/) each pass a fixed locale to the shared page, document, and metadata.
- [src/app/_localized/](../src/app/_localized/) contains the shared view, dictionaries, language navigation, and metadata. The URL determines the locale. The browser language can suggest a language on `/` but never redirects a visitor. No IP geolocation is used.

Each route imports its editor directly. The shared server component `ToolLayout` supplies navigation, the localized guide and structured data. Keep client editor imports out of the shared layout so that an unrelated editor does not add to a page’s initial JavaScript. Compare the external script sources in exported HTML before and after changing this boundary, using the same build settings and compression.

## Shared UI

Look in [src/components/ui/](../src/components/ui/) first for reusable UI. Add only the shadcn/ui primitives a feature needs. The photo tool uses Radix-based Button, Card, Alert, Select, Dialog, ToggleGroup, and Slider with Tailwind v4 CSS variables. Keep localized copy and product logic in the feature or its domain modules.

## Image-processing boundaries

| Layer                       | Responsibility                                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                  | Routes, translations, SEO, input, status, and saving the result.                                                     |
| `src/lib/image-processing/` | Browser-only image processing in TypeScript using Web APIs. No imports from React, Next.js, dictionaries, or routes. |

The UI passes the original `File`, selected output type, and size limit in whole bytes to the browser module. The defaults are JPEG and 2,000,000 bytes. PNG and WebP use the same processing path. The module returns a verified `Blob`, a confirmation request, or a stable error code. The UI clears any previous download and cancels pending work when the file, format, or effective byte limit changes.

### Photo edit history

Each selection entry owns a bounded preview (up to 1024 px on the long edge) and a history of integer rectangles, quarter turns, mirror axes and color settings in the oriented decode space. Duplicate filenames have independent entries. The editor keeps a draft until Apply. A new edit after Undo replaces the redo branch. No output bytes are stored in history.

An edit replaces the affected job and revokes its previous download URL. The queue ignores superseded jobs. Processing decodes the original file again, maps the rectangle back into the decoded bitmap, checks transparency in that area and renders the selected pixels with the requested rotation and reflections. Preview and export share a color transform that processes strips of pixels while preserving alpha. JPEG background flattening follows color correction. Existing decode and byte limits apply.

### File flow

1. Check the file signature, container structure, and image dimensions before decoding. Input files are limited to 32 MiB. Decode admission is limited to 8,192 pixels per side, 26 megapixels for non-JPEG inputs, and 50 megapixels for JPEG. Keep the bytes of a decodable static image if it already matches the output type and byte limit and can be decoded at its original dimensions.
2. Decode with EXIF orientation. Above 26 megapixels, request a JPEG bitmap with a long edge of 4,096 pixels and reject an unexpected bitmap size. The browser may still allocate a full-size buffer during decode. Start JPEG encoding at a maximum edge of 4,096 pixels. Try qualities from 0.92 down to 0.62, shrinking proportionally when needed and stopping at a 1,280-pixel long edge or the original edge if smaller. For limits up to 200 KB, the search can continue down to 480 pixels on the long edge, without upscaling. Check small print after resizing. WebP uses the same quality and size search. PNG starts at the original resolution, uses no quality parameter, and reduces resolution proportionally as needed to fit the byte limit. Encode JPEG transparency against white only after confirmation. Verify that re-encoded PNG and WebP retain transparency where present. For animated images, keep only the default or first frame after confirmation.
3. Before reporting success, verify both the encoded container and Blob MIME type against the requested format and that `Blob.size <= maxOutputBytes`. The download extension must match the actual type. Return an error if the limit cannot be reached at the supported encoding settings.
4. Do not send contents, filenames, or metadata over the network or store files in localStorage. Release temporary resources and object URLs after use. For HEIC/HEIF, try the native decoder first. On failure, load a separate local Web Worker using heic-to/csp; terminate it on cancellation or timeout. The worker ships with the static site and does not send the file to any server.

### ID photo framing

Validate one still photo with `decodePhoto`. Close the decoded bitmap after reading its dimensions. Derive each crop from the original size, the requested aspect ratio, zoom and center. Keep the guides in the preview layer. Use `prepareImage` to encode JPEG at the requested dimensions and check the byte limit. Revoke replaced preview and download URLs and ignore late results after cancellation.

## Release checks

- Review the HEIC decoder’s [upstream license](https://github.com/hoppergee/heic-to) and distribution requirements before publishing the browser bundle.

- Run `pnpm lint`, `pnpm typecheck`, and `pnpm build`. For a release, set the production `SITE_URL` and `SITE_INDEXABLE=true` before building. Run `pnpm exec playwright test tests/e2e/export-links.spec.ts` with the same settings to verify every destination in all six locales, including `html lang`, canonical URLs, reciprocal hreflang links and structured data.
- Use these fixtures for image processing: a compliant JPEG, a large portrait JPEG with EXIF orientation and small text, a transparent PNG, an unreadable file, WebP, AVIF, BMP, animated GIF, and synthetic HEIC. Force the native HEIC decoder to fail in a browser test and verify the fallback JPEG. Check byte counts, output types, and errors. Add focused automated checks with the implementation.
- In Safari on a real iPhone, choose an untouched photo through Photos and Files, record the file type received through each picker, and complete the flow through reattachment. Run repeated selections of the synthetic 48-megapixel EXIF JPEG in Safari on the device and check for tab reloads, memory pressure, upright text, and a reattachable JPEG within the byte limit. Emulation does not replace this check.

## Local PDF import

The dev and build scripts copy versioned PDF.js worker modules, fonts, character maps, color profiles, decoders and licenses into the ignored public/pdfjs directory. Serve the exported modules as JavaScript. The browser imports PDF.js when a PDF is chosen and reads its bytes locally. No third-party CDN or document URL is involved.

The picker owns an abort controller for the document. Closing it or replacing a file destroys the loading task. Thumbnails render sequentially in groups of 20. Selected pages render sequentially into PNG files, with a fresh canvas released after each page. The existing image pipeline checks the requested format and byte limit. Even an unchanged rendered PNG needs a download because the user started with a document.

The ZIP action loads fflate on demand and stores the already encoded images without recompressing them. A change to the result set unmounts the action and cancels a pending download. Test a large scan and a text document on a real phone before increasing the caps.

## Local PDF creation

The images-to-PDF tool reuses the cancellable photo queue. It always re-encodes JPEGs so orientation is applied and source metadata and arbitrary input bytes are excluded. The PDF 1.4 writer in `src/lib/images-to-pdf.ts` embeds these JPEG streams without a second compression pass. It writes a fixed catalog and page tree, tracks byte offsets and enforces the final size limit. Each change discards the previous download URL. Opening the preview loads PDF.js on demand and renders one page at a time from the downloadable file.

## Local PDF compression

The compression action dynamically imports pdf-lib. PDF.js extracts page text before and after the rewrite. The optimizer packs objects, deflates plain content streams and optionally re-encodes unmasked 8-bit DeviceRGB JPEGs sequentially on canvas. Balanced caps the long edge at 2400 px with quality 0.8. Strong uses 1500 px and 0.55. Replace an image only if it shrinks. Skip oversized images and complex decoding. Never rasterize whole pages. Reject recognized signatures, encryption, changed page counts, changed extracted text and files that do not shrink. Cancellation drops stale results between operations. Synchronous compression and library calls may finish before cancellation takes effect.

## Local PDF editing

Merge, organize, split and sign share input validation and output checks in `pdf-edit.ts`. Organize uses the merge editor in single-document mode. A confirmed replacement starts a new history. The exporter copies PDF pages and applies rotation without rasterizing text. Split loads one document, copies each range into a fresh PDF and checks for extra page objects reachable through links. It processes groups sequentially and caps the total output before offering downloads. The ZIP action stores the prepared PDFs without recompressing them.

The signature preview uses the PDF.js viewport for the selected page. The export maps pad coordinates through the crop box and viewer rotation and adds vector strokes to that page with pdf-lib. The original page content remains selectable. Never persist or log ink, preview images or filenames.

## Local background removal

The first release accepts one static JPEG, PNG or WebP up to 32 MiB, 16 megapixels and 8,192 pixels per side. The tool inspects the file before offering inference. Choosing a photo does not start a model download.

1. On request, create a 320 × 320 sample over white and send its pixels to a dedicated worker. Serve U²-NetP and the single-threaded ONNX Runtime Web WASM backend from this origin. The first run needs about 16 MB of assets before transfer compression. The build verifies the model checksum and copies the matching runtime files from the locked dependency.
2. Use the first saliency output as a soft alpha mask. End the worker on success, error, cancellation or timeout. Keep the original available for retry.
3. Multiply the original alpha by the scaled mask and encode a PNG at the decoded dimensions. Offer comparison and zoom before download. Thin edges, reflections and several overlapping subjects can produce artifacts. A saliency mask cannot guarantee a clean cutout.

Check cold load, cancellation, peak memory and fine edges on physical iOS and Android devices before raising the resolution limit. Model provenance and license notices live in [public/ai](../public/ai/NOTICE.txt).

## Photo watermarks

The editor retains the selected files and up to 50 recent edits per photo plus its initial state. Settings store references to local logo files. Only the active preview needs decoded images, sampled to a 1280 px long edge. Preview and export share the same canvas renderer and normalized coordinates.

Prepare PNG renders each original sequentially and closes decoded bitmaps before encoding. It reuses the verified PNG export and fallback encoder from the blur tool. Cancellation discards unfinished results. Editing invalidates prepared links and releases their object URLs. Test a mixed portrait and landscape batch with a transparent logo, cancellation, undo and downloads in mobile Safari.

## On-device OCR

The dev and build scripts copy Tesseract.js 7.0.0, its worker notices, the LSTM builds of tesseract.js-core 7.0.0 and six compressed 4.0.0_best_int language files from the pinned @tesseract.js-data packages into public/ocr. The build checks the file sizes against src/lib/ocr/languages.json. The worker selects one compatible core. The worker and core together are about 4 MB before HTTP compression. See [Tesseract.js](https://github.com/naptha/tesseract.js), [tessdata](https://github.com/naptha/tessdata) and the license files copied alongside the runtime.

The OCR editor checks the file before replacing existing work. Create one same-origin Tesseract worker on the first page that needs OCR, then reuse it for the rest of the job. Ukrainian uses ukr+eng to recognize both alphabets. Show the sum of the two model sizes. Each other selection uses one language. The adapter in src/lib/ocr/engine.ts uses the pinned worker protocol directly so cancellation can terminate the worker during initialization. Recheck the protocol and all six models when upgrading. Each worker request times out after 120 seconds. The worker terminates on success, failure or cancellation.

By default, read the embedded text of each PDF page with PDF.js. Keep explicit spaces, line endings and script changes. Fall back to OCR for blank or unreadable text layers. Users can also force OCR for all pages. Process one page at a time and release the page after extraction. Only pages requiring OCR and upright photos become white-backed PNGs with a maximum long edge of 2,048 pixels. For a single raster scan, also cap rendering at its native pixel density to avoid blurring text. This cap leaves regular PDF image exports unchanged. Transfer its bytes to the worker and retain only the text between pages. The editor revokes the download URL on changes or unmount. It sends no document data to a server and uses no persistent OCR storage.

Before release, use Safari on a physical iPhone to check peak memory and tab reloads with a 20-page synthetic scan. Cancel during model download and recognition, retry and verify the saved text.

## Installable app and offline storage

The static export includes a manifest per locale with a shared app ID and a localized start URL. The PNG icons come from the existing brand SVG. After Next.js exports the pages, `scripts/offline.mjs` generates `out/sw.js` from the TypeScript worker and an allowlist of resources with byte counts and SHA-256 digests. Serve the export at the origin root over HTTPS or on localhost. Keep the resource bytes unchanged at the edge so integrity checks pass.

Opening the footer panel registers a module service worker. The panel sends pack IDs over a MessageChannel. Only an explicit download writes resources to Cache Storage. Fetches omit credentials, reject redirects and verify integrity. The core pack covers the current locale's HTML and route scripts, shared application bundles, icons and PDF.js resources. Background removal and OCR use separate packs. The OCR pack includes the worker, LSTM builds and only the requested language data, including English for Ukrainian. Shared resources count once.

The worker handles only allowlisted same-origin GET paths without queries, authorization headers or byte ranges. Navigation tries the network first and falls back to cached HTML. Other resources use the named cache first. Ordinary requests never populate the cache. Download progress uses uncompressed bytes. Cancellation leaves verified files for retry. Readiness is computed from actual cache keys when the panel opens and after each operation. No editor content or local file identifiers enter the protocol.

Each build has a separate cache. The worker waits for older clients to close before activating and clearing obsolete Fit to Attach caches. Removing offline files clears only the app cache and leaves open editors alone. On a real device, check installation, standalone launch, interrupted downloads, switching offline, reopening the app and recovery after browser storage eviction.
