# Fit to Attach: product

Stage 1 supports one photo and JPEG, PNG, or WebP output up to 2,000,000 bytes. The real iPhone Safari check is required to close the stage.

## Who it helps

Someone is filling out an online form on a phone or computer. The form rejects a photo because the file is too large or in the wrong format. Fit to Attach prepares a file that meets those requirements and lets the user save it to attach again. It does not test other requirements or guarantee acceptance by a third-party site.

## Priorities

Organic search comes first: intent, localized content, indexing, and measurement. Performance comes next and is a release requirement. See the [SEO strategy](seo.md).

## Stage 1 flow

1. Choose one JPEG, PNG, WebP, AVIF, GIF, BMP, or HEIC/HEIF photo.
2. Prepare a JPEG by default. Choose PNG or WebP in the output selector to process the same original. All outputs share the 2,000,000-byte limit.
3. Get a new file or keep the original if it already meets the verified requirements. Show the actual format and size before saving.
4. If the file cannot meet both requirements, explain why and do not mark it as ready. Ask for confirmation before keeping only the first frame of an animated image or replacing transparency with white for JPEG. PNG and WebP retain transparency. Reduce resolution automatically as needed to fit the PNG within the byte limit.

Photos are processed on the device. English is the default. German, French, Italian, Spanish, and Ukrainian each have a dedicated URL.

## Configurable size limit

The default is 2 MB. Choose 500 KB, 1 MB, 5 MB, or a custom limit from 100 KB to 10 MB. Use whole KB or decimal MB with a comma or dot. The units are decimal: 1 KB is 1,000 bytes and 1 MB is 1,000,000 bytes. A valid change reprocesses the original automatically. An invalid value clears the previous result.

## Out of scope for now

Batch processing and ZIP downloads, PDF, SVG, RAW, portal-specific presets, accounts, a backend, and storage. Verify the HEIC/HEIF flow on a real iPhone via both Photos and Files before closing this stage.

## Acceptance checks

- On a real iPhone, complete the full flow: choose a photo, process and save it, then find and attach the result in a test form. Repeat the basic flow in a desktop browser.
- The output has the requested MIME type, the matching extension, and a size no greater than the limit. A large portrait stays upright, small text remains readable, and the page stays responsive.
- Unsupported, unreadable, and over-limit files produce clear errors. Neither the file nor its name is sent over the network.
