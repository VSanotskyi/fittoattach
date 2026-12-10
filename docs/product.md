# Fit to Attach: product

The site scaffold and localization are in place. The image-processing features below are planned, not available yet.

## Who it helps

Someone is filling out an online form on a phone or computer. The form rejects a photo because the file is too large or in the wrong format. Fit to Attach prepares a file that meets those requirements and lets the user save it to attach again. It does not test other requirements or guarantee acceptance by a third-party site.

## Priorities

Organic search comes first: intent, localized content, indexing, and measurement. Performance comes next and is a release requirement. See the [SEO strategy](seo.md).

## MVP flow

1. Choose a JPG or PNG.
2. Set the maximum file size and target format. The first validation scenario is a JPEG no larger than 2,000,000 bytes.
3. Get a new file or keep the original if it already meets the verified requirements. Show the actual format and size before saving.
4. If the file cannot meet both requirements, explain why and do not mark it as ready. Warn about losing transparency before converting a transparent PNG to JPEG.

Photos are processed on the device. English is the default. German, French, Italian, Spanish, and Ukrainian each have a dedicated URL.

## Out of scope for now

Batch processing and ZIP downloads, HEIC, PDF, portal-specific presets, accounts, a backend, and storage. Revisit HEIC after checking what Safari actually receives from Photos and Files.

## Acceptance checks

- On a real iPhone, complete the full flow: choose a photo, process and save it, then find and attach the result in a test form. Repeat the basic flow in a desktop browser.
- The output has the requested MIME type, the matching extension, and a size no greater than the limit. A large portrait stays upright, small text remains readable, and the page stays responsive.
- Unsupported, unreadable, and over-limit files produce clear errors. Neither the file nor its name is sent over the network.
