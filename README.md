# Fit to Attach

A static scaffold for a browser tool that prepares photos to meet an online form's file requirements. Image processing is not implemented yet.

## Development

Use Node.js 24 (see `.node-version`) and pnpm 10.30.0.

- Install dependencies: `pnpm install`.
- Copy `.env.example` to `.env` for local configuration. Do not commit `.env`.
- Start the app: `pnpm dev`, then open [localhost:3000](http://localhost:3000).
- Check code and types: `pnpm lint` and `pnpm typecheck`.
- Build the static site: `pnpm build`. Cloudflare Pages serves the resulting `out/` directory.

Set `SITE_URL` to the real HTTPS origin for release builds. It supplies the canonical and hreflang URLs. Without it, local builds use `https://fit-to-attach.invalid`. Do not publish a build that uses a placeholder origin.

## Documentation

- [Product and MVP scope](docs/product.md)
- [Architecture and release checks](docs/architecture.md)
- [SEO strategy and keyword map](docs/seo.md)
- [Agent instructions](AGENTS.md)

English is the source of truth. Optional local Ukrainian copies live in `docs/uk/` and are ignored by Git. This does not affect the site's Ukrainian locale.

## Tests and CI

- Formatting: `pnpm format:check` to verify; `pnpm format` to fix.
- Unit tests: `pnpm test`. Coverage: `pnpm test:coverage` (HTML report in `coverage/`). The baseline covers locale routing; add coverage with the photo-processing module.
- Browser tests: install Chromium with `pnpm exec playwright install chromium`, then run `pnpm build` and `pnpm test:e2e`. Python 3 serves the local static export during the test.
- Full suite: `pnpm test:all` runs unit tests with coverage, builds the static site, then runs browser tests. Install Chromium once as described above.
- The local pre-commit hook runs formatting, lint, type checks, and the full suite. `pnpm install` enables the hook in a new checkout. If needed, run `pnpm hooks:install`. If Git already has custom hooks, keep them and call `.githooks/pre-commit` from your existing pre-commit hook.
- GitHub Actions runs these checks on pull requests and pushes to `main`. CI does not deploy.
