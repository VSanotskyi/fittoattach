# Repository and deployment controls

## Activate in GitHub

Merging files does not install rulesets. In Settings → Rules → Rulesets, choose New ruleset → Import a ruleset for each JSON file in .github/rulesets. Inspect the preview and save each as Active for main.

1. Import main.json first. Require a current pull request, resolution of review threads and the **checks** job from GitHub Actions (app 15368). Block deletion and force pushes. Keep the bypass list empty. Keep the job name stable.
2. Import owner-merge.json separately. Restrict updates, with only the **Repository admin** role allowed to bypass this second rule **for pull requests only**. Confirm this role and mode in the UI before saving. The first ruleset still applies. Never add this exception to the first ruleset.
3. Verify both rulesets in the effective rules for main. On a new PR check that merge is blocked until CI succeeds. Confirm the owner can merge after resolving threads. Do not test with a destructive push.

The owner is currently the sole administrator. Keep write access minimal and review roles, GitHub Apps, invitations and deploy keys before granting more access. The admin role applies to every administrator. CODEOWNERS requests review but does not grant or restrict permissions.

The owner manually merges after inspecting the diff, CI, and preview. Zero mandatory approving reviews allows owner-authored PRs. GitHub cannot distinguish the owner from automation acting as the same identity. Keep auto-merge disabled. For independent enforcement use a separate identity for automation and require an owner review.

## Actions

Keep the default token read-only, disable workflow approval of PRs, and require approval for all external contributors before running fork workflows. Review workflow and build script changes before authorizing a run. Run untrusted PRs only on GitHub-hosted runners without secrets. Never use privileged pull_request_target to build contributor code.

Review pinned action updates and enable Dependabot alerts and security updates in Settings. The npm entry disables routine version PRs while allowing security updates when enabled. Check secret scanning, push protection, private vulnerability reporting and CodeQL default setup in GitHub.

## Cloudflare Workers

Verify production branch main and separate preview credentials in Workers & Pages → fittoattach → Settings → Builds. Check the build token scope, connected repository, non-production branch filters and deployment commands. Only trusted main builds should deploy to production. Do not expose deployment credentials to untrusted builds. Use a narrowly scoped token and require MFA for maintainers.

Wrangler publishes out/ as static assets. public/_headers is copied to out/_headers for Cloudflare. The framing and object restrictions are intentionally limited and do not constitute a complete script policy. Confirm response headers on a deployed preview and check PDF rendering and local photo selection before merging.
