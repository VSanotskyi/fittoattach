<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Fit to Attach

- Use the [commit message convention](README.md#commit-messages) when proposing or creating commits.
- Use pnpm and Node from `.node-version`. See [README.md](README.md#tests-and-ci) for format, lint, typecheck, unit coverage, build, and browser checks.
- See [README.md](README.md) for setup, [docs/product.md](docs/product.md) for scope, and [docs/architecture.md](docs/architecture.md) for design and release checks.
- Write canonical repository docs in English. If local Ukrainian copies exist in `docs/uk/`, update the corresponding copies when changing the English docs. Never stage or force-add them.
- Prioritize organic search as described in [docs/seo.md](docs/seo.md). Treat mobile performance as a release requirement; do not add meta keywords.
- Preserve static export. Do not add server runtime features, API routes for uploads, accounts, storage, or new dependencies without a task-specific reason and approval for an architectural change.
- Look in `src/components/ui/` first for shared UI. Add only the shadcn/ui primitives needed by the feature. Keep product copy and logic outside these primitives.
- Use the same component variant for actions with the same role. Use the shared shadcn/ui `Button` with its `variant` and `size` props. Use an accent variant for the primary action, a lower-emphasis variant for secondary actions, and a shared icon size for icon-only buttons.
- Keep button colors, borders, radii, typography, padding, and hover, focus, and disabled states in the shared component or theme. Check existing variants before adding a style there. Use local `className` only for layout, such as width or alignment. Preserve visible keyboard focus.
- After processing, "Save JPEG" is the primary action and "Choose a photo" is secondary. Use the shared `Select` for "Output format" and reserve `Button` styles for buttons.
- Choose UI icons from the Lucide set in the [shadcn icons directory](https://www.shadcn.io/icons) and use named imports from `lucide-react`. Do not hand-draw a duplicate SVG or mix icon sets. Keep the brand logo separate.
- Keep image processing separate from React, routes, and dictionaries. Pass error codes to the UI for translation. Never send user files, filenames, or their metadata to a server or analytics provider.
- Keep locale URLs and metadata in sync. Update all supported dictionaries when adding user-facing text. EN stays at `/`; do not redirect based on browser language or location.
- Do not report a resize as successful unless the actual output type and byte count match the request. Report real-device checks separately from browser emulation.

## Test requirements for every change

- Add a regression test for each bug fix. Reproduce the failure on the previous behavior, then verify the fix. Cover new logic with focused unit tests and user-visible workflows with Playwright against the static export.
- Put logic tests in `tests/unit/**/*.test.ts` (Node) and isolated editor tests in `tests/unit/**/*.test.tsx` (Vitest in Chromium). Mount only the component under test, unmount it after each case and verify the actual output. Run both projects with `pnpm test:coverage` to check the 70% line minimum for all of `src/`. Keep exported-site flows in `tests/e2e/`.
- Use synthetic fixtures only. Never include personal files, filenames, metadata or secrets in tests, traces or CI artifacts. Check local processing for unexpected network traffic. Any allowed network request must have a specific purpose and a narrow match.
- Test success, invalid inputs, exact limits and one step beyond them. For asynchronous work, cover cancellation, stale results, errors and retry. Use controlled timers for timeouts. Verify cleanup of workers, bitmaps and object URLs. Inspect exported file bytes, type, dimensions and size where applicable.
- Run `pnpm format:check`, `pnpm lint`, `pnpm typecheck` and `pnpm test:all` before committing. Keep the V8 thresholds in `vitest.config.mts` for all source files and for `src/lib/**/*.ts`. Add tests if coverage falls. Never lower thresholds, exclude code, skip tests or weaken assertions to make a change pass.
- For UI changes, run `pnpm exec playwright test --browser=webkit --grep @smoke` after building. Keep a narrow-screen import, edit and download flow in this suite. Use roles and accessible names, wait for observable state and avoid fixed sleeps. Report browser emulation and real-device Safari evidence separately.
- For routing, locale, layout or metadata changes, check both the default preview and an indexable build. Export `SITE_URL=https://release.example.org` and `SITE_INDEXABLE=true` in a separate shell before running `pnpm build` and `pnpm exec playwright test tests/e2e/export-links.spec.ts tests/e2e/static-seo.spec.ts`. Never publish this example build. Check canonical, hreflang, robots, sitemap, social cards, structured data and local anchors.
- Keep CI checks reproducible from the lockfile. Pin actions by full commit SHA, keep permissions minimal and retain browser failure diagnostics. Report commands run, failures and any unverified checks.

## UI and UX requirements for every tool

- Use the shared `Document`, `ToolMain` and `ToolHeading` layout. Pass the active state to hide the introduction after file selection while keeping the H1 style and accent. A custom page layout must preserve one `main#main-content` with `tabIndex={-1}`, one localized H1 and the first keyboard link to skip navigation. Keep the same spacing, heading scale, theme tokens and focus treatment as the other tools.
- Use `FilePickerButton` for the main file chooser. Pass `hasFiles` so the first selection uses `default` and adding or replacing files uses `secondary`. Give the current primary action, including a ready download, the accent. Use `outline` for auxiliary controls, `ghost` for quiet actions and `destructive` for confirmed removal. Use `touch` for labeled actions and `icon-touch` with a localized accessible name for icon buttons.
- Label destructive actions with their actual effect. Reserve Cancel for stopping a pending action or dismissing a dialog. Before discarding pages or edits, provide confirmation or a working undo. Focus the safe action first, support Escape and return focus to the opener or a sensible remaining control. Reject invalid replacements without losing valid work.
- Keep controls at least 44 × 44 CSS pixels. Check 320 px and desktop layouts, light and dark themes, long names, all supported locales, and empty, busy, error and completed states. Keep quantities with their units using nonbreaking spaces or a nonwrapping span. Avoid horizontal scrolling or clipped labels.
- Provide a keyboard alternative to drag gestures. Keep focus visible, label inputs, announce progress and errors, and respect reduced motion. Extend `tests/e2e/ui-consistency.spec.ts` for shared behavior and exercise each affected editor after selecting a file.
