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
