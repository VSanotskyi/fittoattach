# Fit to Attach: architecture

## Current state

One Next.js App Router application using TypeScript and Tailwind. It exports a static site to `out/` for Cloudflare Pages. Node.js is used for development and builds, not to process photos. There is no API, database, storage, or account system.

- [app/(default)/](../app/%28default%29/) serves English at `/`.
- [app/[locale]/](../app/%5Blocale%5D/) generates `/de/`, `/fr/`, `/it/`, `/es/`, and `/uk/` from the supported locale list.
- [app/_localized/](../app/_localized/) contains the shared view, dictionaries, language navigation, and metadata. The URL determines the locale. The browser language can suggest a language on `/` but never redirects a visitor. No IP geolocation is used.

## Boundaries for the next step

| Layer                             | Responsibility                                                                                                       |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `app/`                            | Routes, translations, SEO, input, status, and saving the result.                                                     |
| `lib/image-processing/` (planned) | Browser-only image processing in TypeScript using Web APIs. No imports from React, Next.js, dictionaries, or routes. |

The UI calls the module after the user selects a file. The module accepts a `File`, target MIME type, and maximum size in whole bytes. It returns a verified result (`Blob`, MIME type, and actual size) or a stable error code. The UI translates errors and does not implement compression. Add the module with the first working use case; do not create empty directories in advance.

### File flow

1. Verify that the format is supported and the image can be decoded. Neither the extension nor the `accept` attribute is sufficient validation. Keep a valid original unchanged if it already meets the requirements.
2. Preserve the correct image orientation. For JPEG, adjust quality and, if needed, reduce dimensions within the chosen readability threshold. Canvas's quality parameter does not affect PNG: preserve alpha unless the user is warned before converting to JPEG.
3. Before reporting success, verify that the encoder returned data in the requested type and that `Blob.size <= maxBytes`. The download extension must match the actual type. Return an error if the limit cannot be reached without an unacceptable loss of quality.
4. Do not send contents, filenames, or metadata over the network or store files in localStorage. Release temporary resources and object URLs after use. Consider a Web Worker only after measuring performance on a phone.

## Release checks

- Run `pnpm lint`, `pnpm typecheck`, and `pnpm build`. Check all six static locale pages, including `html lang`, canonical URLs, and reciprocal hreflang links. Set the real `SITE_URL` for release builds.
- Use these fixtures for image processing: a compliant JPEG, a large portrait JPEG with EXIF orientation and small text, a transparent PNG, and an unreadable file. Verify byte counts, output types, and errors. Add focused automated checks with the implementation.
- In Safari on a real iPhone, choose an untouched photo through Photos and Files, record the file type received through each picker, and complete the flow through reattachment. Emulation does not replace this check.
