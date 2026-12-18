# Fit to Attach

[![CI](https://github.com/VSanotskyi/fittoattach/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/VSanotskyi/fittoattach/actions/workflows/ci.yml)
[![Production monitor](https://github.com/VSanotskyi/fittoattach/actions/workflows/production-monitor.yml/badge.svg?branch=main)](https://github.com/VSanotskyi/fittoattach/actions/workflows/production-monitor.yml)

**Get photos and PDFs ready for email and online forms.** Set a file size limit, resize a photo to the required dimensions, or turn a stack of scans into one PDF. Fit to Attach is free and runs in your browser. Your files stay on your device, and you don't need an account.

**[Open Fit to Attach](https://fittoattach.com/)** · [All tools](#choose-a-tool) · [Questions and answers](https://fittoattach.com/faq/) · [Run locally](#development)

[English](https://fittoattach.com/) · [Deutsch](https://fittoattach.com/de/) · [Français](https://fittoattach.com/fr/) · [Italiano](https://fittoattach.com/it/) · [Español](https://fittoattach.com/es/) · [Українська](https://fittoattach.com/uk/)

[![The 500 KB photo compressor shows the 1.65 MB original and a 445.28 kB JPEG side by side, with controls to edit or save the result.](docs/screenshots/compress-photo.png)](https://fittoattach.com/compress-image-to-500kb/)

In this example, a 1.65 MB image fits a 500 KB limit after compression. Open either preview to check the details before saving. [Try the 500 KB preset](https://fittoattach.com/compress-image-to-500kb/).

## Choose a tool

| What you need                   | How to do it                                                                                                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A smaller photo                 | [Compress photos](https://fittoattach.com/) in batches of up to 20. Crop, rotate, or adjust each image and undo edits independently.                                     |
| A photo with private details    | [Blur faces or cover sensitive details](https://fittoattach.com/blur-photo/). Undo individual changes and save a flattened PNG.                                          |
| Photos to sign                  | [Watermark photos](https://fittoattach.com/watermark-photo/) with text or a logo, adjust its position and save individual PNGs.                                          |
| A photo without location tags   | [Remove EXIF and GPS](https://fittoattach.com/remove-exif/) from a JPG, PNG or WebP and download a verified PNG copy.                                                    |
| Exact pixel dimensions          | [Resize an image](https://fittoattach.com/resize-image/) by width, height, or percentage. Set both dimensions and choose how to fit the frame.                           |
| A JPG for a form                | Convert [HEIC](https://fittoattach.com/heic-to-jpg/), [PNG](https://fittoattach.com/png-to-jpg/), or [WebP](https://fittoattach.com/webp-to-jpg/) to JPG.                |
| A picture of a PDF page         | [Convert PDF to JPG or PNG](https://fittoattach.com/pdf/). Select the pages you need and save them separately or together in a ZIP.                                      |
| One document from several scans | [Turn photos into a PDF](https://fittoattach.com/images-to-pdf/). Arrange the pages, choose margins and paper size, and preview the document.                            |
| Text in a scan                  | [Extract text from a photo or PDF](https://fittoattach.com/ocr/). Choose the language, review the text and copy it or save a TXT file on this device.                    |
| A portrait for a form           | [Crop an ID photo](https://fittoattach.com/id-photo/). Check the framing and save a JPEG with exact dimensions and a file size limit.                                    |
| Pages in the wrong order        | [Organize PDF pages](https://fittoattach.com/organize-pdf/). Move, rotate or delete pages and save a copy.                                                               |
| Selected PDF pages              | [Split a PDF](https://fittoattach.com/split-pdf/). Save individual pages or ranges as separate documents or in one ZIP.                                                  |
| A handwritten signature         | [Sign a PDF](https://fittoattach.com/sign-pdf/). Draw a visible signature on one page. The drawing provides no cryptographic verification.                               |
| A smaller PDF                   | [Compress a PDF](https://fittoattach.com/compress-pdf/). Start with Lossless to preserve image quality. For JPEG scans, try Balanced or Strong and check the fine print. |

## Send several photos as one PDF

[![Photos to PDF with three images in page order, A4 paper, 5 mm margins and a 2.51 MB result under the selected 5 MB limit.](docs/screenshots/photos-to-pdf.png)](https://fittoattach.com/images-to-pdf/)

Choose up to 20 photos. Drag a page or use the arrows to move it, then open **Preview PDF** to check the order and zoom in on small text. The size limit applies to the whole PDF.

If you already have a PDF, the [PDF compressor](https://fittoattach.com/compress-pdf/) accepts up to 20 pages and 32 MiB. It checks the page count and extracted text before offering a smaller copy. Already optimized files may not shrink. Keep the original, especially for signed or password-protected documents, which the compressor doesn't support.

## Which file size should I choose?

Use the largest file size the form accepts to preserve detail. If the form says **less than 2 MB**, use the 1.9 MB shortcut. For a batch of up to 20 photos the limit applies to each file separately.

A file can meet a byte limit and still be too small in pixels. Here is what happened when we compressed the same 10,498,543-byte synthetic JPEG (1,600 × 2,400 px) at five limits.

| Maximum file size                                          | Saved JPEG (bytes) | Dimensions (px) |
| ---------------------------------------------------------- | -----------------: | --------------: |
| [100 KB](https://fittoattach.com/compress-image-to-100kb/) |             91,085 |       379 × 569 |
| [200 KB](https://fittoattach.com/compress-image-to-200kb/) |            159,992 |       506 × 759 |
| [500 KB](https://fittoattach.com/compress-image-to-500kb/) |            498,654 |     900 × 1,350 |
| [1 MB](https://fittoattach.com/compress-image-to-1mb/)     |            882,419 |   1,200 × 1,800 |
| [2 MB](https://fittoattach.com/)                           |          1,963,983 |   1,600 × 2,400 |

For a form requiring at least 600 pixels in height, the 100 KB version of this example falls short. The 200 KB version meets that requirement if the form allows it. Check the actual dimensions of your saved photo. Results depend on the image and browser. See the [test method and browser version](docs/seo.md#measured-examples).

## Development

Use Node.js 24 (see `.node-version`) and pnpm 10.30.0.

- Install dependencies: `pnpm install`.
- Copy `.env.example` to `.env` for local configuration. Do not commit `.env`.
- Start the app: `pnpm dev`, then open [localhost:3000](http://localhost:3000).
- Check code and types: `pnpm lint` and `pnpm typecheck`.
- Build the static site: `pnpm build`.
- Test installation and offline downloads against the build with `pnpm exec playwright test tests/e2e/offline.spec.ts`. The service worker is generated only for the static export. See [offline storage](docs/architecture.md#installable-app-and-offline-storage).

## Deploy to Cloudflare Workers

For the public site only, build the static export with the canonical origin and indexing enabled. Check the export before deploying it to the existing `fittoattach` Worker.

```sh
export SITE_URL=https://fittoattach.com
export SITE_INDEXABLE=true
pnpm build && pnpm test:e2e static-seo.spec.ts
```

After the checks pass, run `npx wrangler deploy` from the repository root. Use a separate shell for previews and build them with `SITE_INDEXABLE=false pnpm build`. These settings are baked into the export at build time.

Wrangler serves `out/` as static assets, enforces trailing slashes on HTML routes, and returns `404.html` with HTTP 404 for unknown paths. See the [SEO release checklist](docs/seo.md#release-checklist) for domain redirects and indexing checks.

## Documentation

- [Product features and limits](docs/product.md)
- [Product roadmap](docs/roadmap.md)
- [Deferred release stability plan](docs/release-stability-plan.md)
- [Repository security and branch rules](docs/repository-security.md)
- [Architecture and release checks](docs/architecture.md)
- [SEO strategy and keyword map](docs/seo.md)
- [Agent instructions](AGENTS.md)

English is the source of truth. Optional local Ukrainian copies live in `docs/uk/` and are ignored by Git. This does not affect the site's Ukrainian locale.

## Commit messages

Use `type: short description` or `type(scope): short description` when a scope adds clarity. Write the subject in English, start with a lowercase imperative verb, aim for 72 characters or fewer, and omit the final period. Keep unrelated changes in separate commits; choose the type by the main purpose, not by every file touched.

| Type       | Use when                                               |
| ---------- | ------------------------------------------------------ |
| `feat`     | Add or change a user-facing capability                 |
| `fix`      | Correct unintended behavior                            |
| `docs`     | Change documentation only                              |
| `refactor` | Restructure code without changing behavior             |
| `perf`     | Improve performance without changing intended behavior |
| `test`     | Add or adjust tests only                               |
| `style`    | Change code formatting only                            |
| `build`    | Change build tooling or dependencies                   |
| `ci`       | Change CI configuration or workflows                   |
| `chore`    | Make other maintenance changes                         |

Examples: `feat: add WebP output`, `fix: prevent stale download links`, `docs: document commit conventions`.

## Tests and CI

- Formatting: `pnpm format:check` to verify; `pnpm format` to fix.
- Install Chromium once with `pnpm exec playwright install chromium` before running the unit suite or committing changes.
- Run `pnpm test` for all Vitest tests. Use `pnpm exec vitest run --project node` for logic tests or `pnpm exec vitest run --project components` for isolated React editors in headless Chromium. Component tests use browser APIs such as Canvas without building the app.
- Run `pnpm test:coverage` to measure both Vitest projects together. The V8 report includes every TypeScript and TSX file under `src/`. CI requires at least 70% line coverage overall. See `vitest.config.mts` for all thresholds, including the stricter checks for `src/lib/`. Open `coverage/index.html` or inspect `coverage/coverage-summary.json` for per-file results.
- Run `pnpm build` and `pnpm test:e2e` to test the static export in Playwright. Python 3 serves the local site. These end-to-end tests are separate from Vitest coverage.
- Run `pnpm test:all` for coverage, the static build and end-to-end tests. See `AGENTS.md` for the regression and UI checklist.
- Local commits and automatic merge commits run the same checks. Fast-forward merges create no commit. Markdown heading underlines such as `=======` following a title are allowed.
- The hook fetches `origin/main` before the checks and again after the test suite. It blocks commits if the fetch fails, the index contains unresolved conflicts or newly staged conflict markers, or the proposed parents do not include the latest main commit. It leaves your staged files and working tree untouched. Save local edits, merge or rebase onto `origin/main`, resolve conflicts and stage the resolutions before retrying. A merge in progress can supply the latest main commit through its incoming parent.
- The local pre-commit hook runs formatting, lint, type checks, and the full suite. `pnpm install` enables the hook in a new checkout. If needed, run `pnpm hooks:install`. If Git already has custom hooks, keep them and call `.githooks/pre-commit` from your existing pre-commit hook.
- GitHub Actions runs these checks on pull requests and pushes to `main`. It also runs a WebKit smoke test and verifies both SEO suites against an indexable export using a reserved example origin. CI retains Playwright traces and error contexts for seven days on failure. Use synthetic inputs only. CI does not deploy.
- To reproduce the WebKit check after a build, install the browser with `pnpm exec playwright install webkit` and run `pnpm exec playwright test --browser=webkit --grep @smoke`. On Linux, install missing system libraries with Playwright’s `--with-deps` option. [Real iPhone release checks](docs/architecture.md#release-checks) remain separate.

## Production monitoring

The **Production monitor** GitHub Actions workflow runs from `main` at 00:23, 06:23, 12:23 and 18:23 UTC. GitHub can delay scheduled jobs. To check a deployment immediately, use **Actions → Production monitor → Run workflow** on `main`. Run `node scripts/monitor.mjs` locally with Node 24 to perform the same public GET requests.

The monitor uses the app's locale and destination lists, independent of sitemap availability. It checks up to four pages at once with a 15-second timeout per request. Each page must return HTTP 200 and HTML with one matching canonical and no blocking robots or Googlebot directive in the head or X-Robots-Tag header. It does not follow redirects or retry failures.

After checking the pages, it fetches `/sitemap.xml` once. The XML must list every canonical URL exactly once with a valid publication date. Missing, duplicate or unexpected URLs fail the check. The monitor never follows URLs from the sitemap. Use Search Console URL Inspection for Google's actual index status.

Any failure marks the run red after all pages have been checked. Review the run summary and download the **production-monitor** artifact within 30 days. Its JSON records each URL, UTC start time, duration in milliseconds, HTTP status, Cloudflare Ray ID and cache status when present, canonical URLs, indexing directives and issues. For a 5xx, match the Ray ID and timestamp against available Cloudflare logs and recent deployments. A new manual run can confirm recovery without replacing the original evidence.
