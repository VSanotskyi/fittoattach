# Fit to Attach: product

Stage 1 supports 1 to 20 photos and JPEG, PNG, or WebP output with a default limit of 2,000,000 bytes per file. The real iPhone Safari check is required to close the stage.

## Who it helps

Someone is filling out an online form on a phone or computer. The form rejects a photo because the file is too large or in the wrong format. Fit to Attach prepares a file that meets those requirements and lets the user save it to attach again. It does not test other requirements or guarantee acceptance by a third-party site.

## Priorities

Organic search comes first: intent, localized content, indexing, and measurement. Performance comes next and is a release requirement. See the [SEO strategy](seo.md).

## Stage 1 flow

1. Choose 1 to 20 JPEG, PNG, WebP, AVIF, GIF, BMP, or HEIC/HEIF photos in one dialog. A larger selection replaces the current batch with the first 20 files in the order returned by the browser.
2. Processing starts automatically with JPEG as the default. One output format and byte limit apply to each photo. Changing either setting reprocesses the batch and removes previous downloads.
3. One photo gets the before-and-after preview. A batch appears in selection order with thumbnails, filenames, and per-file status. Each converted output shows its size and has a save action. If an original already meets the requirements, use it directly.
4. Processing continues with the next photo when a file fails or needs confirmation. Approve the first frame of an animated image or a white background for transparent JPEG output per photo. PNG and WebP retain transparency. PNG resolution may be reduced to fit the byte limit.

Photos are processed on the device. English is the default. German, French, Italian, Spanish, and Ukrainian each have a dedicated URL.

## Editing a photo

Select Edit on a photo. In Crop, rotate or mirror the photo, pick an aspect ratio or drag any corner to adjust width and height independently. The opposite corner stays fixed. On small screens and touch devices you can also enter the width and height in pixels. Drag the frame or use the arrow keys (Shift moves ten pixels). With the frame focused, use Alt + arrow keys to resize from the bottom right. Pinch or use the zoom slider to change the frame size. The pixel readout describes the selection before compression.

Choose Adjust to change brightness, contrast, saturation and warmth on the selected region. Hold the eye button to see the original. Each slider drag adds one history step.

Apply updates only that photo. Cancel or Escape discards the edits made since opening the editor. Undo and Redo work inside the editor and after applying. Reset restores the entire photo and can itself be undone. Each photo keeps its history across output format and size limit changes. Replacing the selection or leaving the page clears history.

## Configurable size limit

The home page starts at 2 MB. The shortcut beside the 2 MB preset switches the whole selection to 1.9 MB and returns focus to the limit selector. Compression pages start at 100 KB, 200 KB, 500 KB or 1 MB. HEIC, PNG and WebP conversion pages start at 5 MB with JPEG selected. All pages allow changes to the limit. For forms requiring less than 2 MB, choose 1.9 MB (1,900,000 bytes). You can also choose 100 KB, 200 KB, 500 KB, 1 MB, 5 MB, or a custom limit from 100 KB to 10 MB. Use whole KB or decimal MB with a comma or dot. The units are decimal: 1 KB is 1,000 bytes and 1 MB is 1,000,000 bytes. A valid change reprocesses the batch automatically. An invalid value clears previous results.

## Resize image

Open **Resize image** to scale up to 20 photos locally. The default is 50% with a 2 MB limit per file. Choose a width or height to calculate the other side for each edited photo, or set both dimensions. Exact size preserves the whole frame with white JPEG margins or transparent PNG/WebP margins by default. Stretch changes the aspect ratio. Crop first to fill a frame without margins or distortion.

Resize undo and redo apply to the batch. Each photo keeps its own edit history. Whole percentage values range from 1 to 400. Output is limited to 8192 px per side and 16 million pixels. Large JPEGs may use a reduced decoding buffer. Upscaling cannot recover missing detail. If no encode fits the limit, the app blocks the download and keeps the requested dimensions.

## Photos to PDF

Open **Photos to PDF** to add up to 20 images, including JPEG, PNG and HEIC. Drag a handle or use the arrows to reorder pages. Each page has its own editor and undo history. Choose A4, A5, Letter or image size (96 pixels per inch for the processed image), orientation and margins. Auto orientation follows each photo.

The total PDF limit defaults to 5 MB. The encoder shares the budget equally across pages and reserves space for PDF structure. A complex page can exceed its share even when others are small. Increase the limit or remove photos if needed. Confirm white backgrounds for transparent images and first frames for animations. Preview the actual PDF to check readability before saving. The document contains raster images without searchable text.

## PDF to JPG or PNG

Use the expand button on a thumbnail to read a page without changing its selection. After conversion, open the result to check the actual JPG or PNG before saving. Pinch or use the zoom buttons, drag to pan, and use Fit to show the whole page again.

Open **PDF** in the main menu, select an unprotected PDF up to 32 MiB and pick a format. Documents with up to 20 pages start with all pages selected. For longer documents, browse 20 thumbnails at a time and pick up to 20 pages across groups. Select all applies to the visible group. Clear selection clears every group. Cancel preserves the previous batch and its edits. Switching tools with files open keeps the current work in its tab and opens the other tool separately.

Import replaces the batch once all selected pages have rendered. Each page becomes a raster image on white in document order, with a 2,048 px long edge before compression. The existing format, byte limit, editing and undo controls apply. Check small text before saving. Searchable text, interactive fields and links do not survive rasterization.

Save one image at a time, or use **Save ZIP** when all images in a multi-page import are ready. The archive contains the latest results named by source page number. The size limit applies to each image, not the combined archive. Import again to process more pages.

See the [roadmap](roadmap.md) for upcoming capabilities.

## Out of scope for now

ZIP for ordinary photo batches, per-file output settings, SVG, RAW, portal-specific presets, accounts, a backend, and storage. Verify the HEIC/HEIF flow on a real iPhone via both Photos and Files before closing this stage.

## Acceptance checks

- On a real iPhone, complete the full flow: choose a photo, process and save it, then find and attach the result in a test form. Repeat the basic flow in a desktop browser.
- The output has the requested MIME type, the matching extension, and a size no greater than the limit. A large portrait stays upright, small text remains readable, and the page stays responsive.
- Unsupported, unreadable, and over-limit files produce clear errors. Neither the file nor its name is sent over the network.

## Compress PDF

Choose a local PDF of up to 32 MiB and 20 pages at /compress-pdf/. Lossless keeps the embedded images intact. Balanced and Strong also try to recompress eligible RGB JPEGs and may soften small print. Switch modes to retry with the original. The result includes the before and after sizes, savings and a full-screen preview with zoom. Inspect important details before saving. An already optimized PDF may not shrink.

The tool checks page count and extracted text before offering a smaller file. This check cannot guarantee identical rendering or interactive behavior. Keep the original. Password-protected and digitally signed documents are unsupported.

## ID photos

Open a still JPEG, PNG or WebP up to 32 MiB, 16 megapixels and 8,192 pixels per side. Choose 600 × 600, 413 × 531 or custom dimensions from 32 to 4,000 pixels per side. Set a limit from 1 to 10,000 KB (1 KB = 1,000 bytes). Move the photo with a pointer or arrow keys, zoom and check the optional guides. Only the photo appears in the exported JPEG. Confirm a white background for transparent images. If the size limit cannot be met, adjust it or the dimensions and try again. Check the issuing authority’s requirements before submitting.

## Organize PDF pages

Open one PDF up to 20 pages and 32 MiB. Drag pages or use the move buttons, rotate in 90° steps and remove pages. Undo and redo changes, preview the result and save a new PDF. Confirm before replacing the document. The editor rejects encrypted files, interactive forms and existing digital signatures.

## Split PDF

Choose a PDF with up to 20 pages and 32 MiB. Each comma starts a new file. For example, `1–3, 5` exports pages 1 through 3 together and page 5 separately. A page can appear only once. Check the groups, prepare the PDFs and save a single document or download all parts in a ZIP. The combined output limit is 32 MiB because separate PDFs can duplicate fonts and images.

## Handwritten PDF signatures

Draw on the pad with a finger, stylus or mouse. Keyboard users can press Space to lift or lower the pen and draw with the arrow keys. Choose one page, place the signature and drag it or use arrow keys to move it. Adjust the size, undo the placement or prepare and preview the copy. The visible drawing provides no cryptographic proof of identity or document integrity.

Both tools keep files local and reject encrypted files, interactive forms and existing digital signatures. Check for hidden information before sharing a document. Splitting pages does not redact their contents.

## Remove EXIF and GPS

Choose one static JPEG, PNG or WebP up to 32 MiB, 16 MP and 8192 pixels per edge. The tool reports embedded EXIF and the GPS pointer in the primary TIFF directory without displaying coordinates. A missing tag does not prove the original is anonymous. Addresses, faces and landmarks can remain visible.

The browser draws the oriented pixels onto a fresh canvas and exports `photo.png`. The tool checks PNG dimensions and chunk types before offering a download. The copy may be larger than the original. Compare the original and copy or reset to discard both previews. No model or file upload is required.

## Blur or cover areas

On the blur page, select one still JPEG, PNG or WebP up to 16 MP, 8192 pixels per edge and 32 MiB. Drag a rectangle over the image to apply the chosen effect. With the canvas focused, use arrows to start or move a rectangle, Shift and arrows to resize it, Enter to apply, or Escape to cancel.

Blur can leave details recognizable. Use an opaque cover for sensitive text and check the result before sharing. Covers stay opaque even where later blurs overlap. Undo, redo and reset work on the current photo. Selecting a new valid photo starts a new history. Prepare the PNG after the last edit, then save the flattened copy. The original stays on the device.

## Watermark photos

Choose up to ten still JPEG, PNG or WebP files, up to 64 MiB combined. Each photo or logo must fit within 16 MP, 8192 pixels per edge and 32 MiB. Type up to 80 characters or choose an image as a logo. Drag the mark, use the arrow keys or choose one of nine positions. Repeating it sets the spacing automatically. Transparency starts at 25%. Set it to 0% for full strength or up to 95% for a faint mark.

Apply to all copies the current settings to the other photos. Check the placement on each image. Undo, redo and reset affect only the selected photo. Preparing the PNGs processes one photo at a time at its original dimensions. Save each result separately. A visible watermark does not prevent copying.

## On-device OCR

Choose one still JPEG, PNG or WebP (up to 16 megapixels and 8,192 pixels per side) or a PDF with up to 20 pages. The file limit is 32 MiB. Choose English, German, French, Italian, Spanish or Ukrainian independently of the interface language. The Ukrainian option includes English for mixed-script photos and scans. The tool shows the total language download size before recognition starts.

Automatic mode reads the existing text of each PDF page in its original languages. Pages without usable text use OCR. A text-only PDF needs no OCR downloads. A PDF text layer may include hidden text or omit words inside images. If the result is incomplete or differs from the visible page, use OCR for all pages.

Review the text in page order. Verify names and numbers against the original, especially in skewed scans, tables and handwriting. Copy the edited text or save the full text as a UTF-8 TXT file. If clipboard access fails, select the text and copy manually. A failed replacement or cancelled retry keeps the existing text.

## Install and use offline

Open "Install & use offline" in the footer. Use the browser's install prompt when available or follow the menu instructions. On iPhone and iPad, add the app to the Home Screen and open it there before preparing offline files. Installation and downloading tools are separate choices.

Download the photo and PDF tools for the current interface language. Background removal and OCR are optional downloads with separate sizes. Choose each OCR language you need. Ukrainian includes English for mixed text. Check for "Ready offline" before disconnecting. You can cancel a download, resume missing files or remove all offline tools and languages after confirmation.

The browser may reclaim space and an app update can require a fresh download. Check the status again before working offline. Original files, edits, signatures, recognized text and results stay out of the offline cache. Save your output before closing the editor.
