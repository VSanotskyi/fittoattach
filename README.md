# Fit to Attach

[Product roadmap](docs/roadmap.md)

[Fit to Attach](https://fittoattach.com/) compresses photos for online forms and converts [HEIC](https://fittoattach.com/heic-to-jpg/), [PNG](https://fittoattach.com/png-to-jpg/) and [WebP](https://fittoattach.com/webp-to-jpg/) to JPEG. You can also import PDF pages as JPG or PNG and save a batch as a ZIP. Processing stays on your device. You can crop, rotate and adjust each photo before saving.

**Use the app in your language**

[English](https://fittoattach.com/) · [Deutsch](https://fittoattach.com/de/) · [Français](https://fittoattach.com/fr/) · [Italiano](https://fittoattach.com/it/) · [Español](https://fittoattach.com/es/) · [Українська](https://fittoattach.com/uk/)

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

- [Product and MVP scope](docs/product.md)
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
- Unit tests: `pnpm test`. Coverage: `pnpm test:coverage` (HTML report in `coverage/`). The V8 report includes every TypeScript and TSX file under `src/`. See `coverage/coverage-summary.json` for per-file totals. Playwright exercises the exported app separately and does not contribute to unit coverage.
- Browser tests: install Chromium with `pnpm exec playwright install chromium`, then run `pnpm build` and `pnpm test:e2e`. Python 3 serves the local static export during the test.
- Full suite: `pnpm test:all` runs unit tests with coverage, builds the static site, then runs browser tests. Install Chromium once as described above.
- The local pre-commit hook runs formatting, lint, type checks, and the full suite. `pnpm install` enables the hook in a new checkout. If needed, run `pnpm hooks:install`. If Git already has custom hooks, keep them and call `.githooks/pre-commit` from your existing pre-commit hook.
- GitHub Actions runs these checks on pull requests and pushes to `main`. CI does not deploy.

## Production monitoring

The **Production monitor** GitHub Actions workflow runs from `main` at 00:23, 06:23, 12:23 and 18:23 UTC. GitHub can delay scheduled jobs. To check a deployment immediately, use **Actions → Production monitor → Run workflow** on `main`. Run `node scripts/monitor.mjs` locally with Node 24 to perform the same public GET requests.

The monitor uses the app's locale and destination lists, independent of sitemap availability. It checks up to four pages at once with a 15-second timeout per page. Each URL must return HTTP 200 and HTML with one matching canonical and no blocking robots or Googlebot directive in the head or X-Robots-Tag header. It does not follow redirects or retry failures. It checks HTTP responses, not Google index status.

Any failure marks the run red after all pages have been checked. Review the run summary and download the **production-monitor** artifact within 30 days. Its JSON records each URL, UTC start time, duration in milliseconds, HTTP status, Cloudflare Ray ID and cache status when present, canonical URLs, indexing directives and issues. For a 5xx, match the Ray ID and timestamp against available Cloudflare logs and recent deployments. A new manual run can confirm recovery without replacing the original evidence.
