# Next static assets across deployments

Cloudflare can route successive requests to different Workers versions during propagation. An old HTML document can therefore request a chunk that the new manifest no longer contains. Merely retaining old chunks in the new release does not cover the reverse direction: new HTML may reach a location still serving the old asset manifest. See [Cloudflare version skew](https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/).

## Status

`scripts/stage-next-assets.mjs` prepares local artifacts only. It is **not connected to the current Cloudflare Git build/deploy flow** and does not deploy or establish global propagation. Merging this script alone does not protect production. Do not deploy its output until the artifact provenance, two-stage release path, propagation gate, serialization, rollback and retention policy have been implemented and verified for the actual environment.

## Preparation

Obtain the exact complete export currently deployed, including any previously retained static assets, and an immutable complete export of the candidate built once. Keep their provenance and checksums. Rebuilding the old commit is not equivalent: build IDs and chunk names can differ. If the actual current artifact is unavailable, stop; a few successful URL checks cannot establish its completeness. Bootstrap artifact retention first.

With both snapshots frozen, run:

```sh
node scripts/stage-next-assets.mjs OLD_EXPORT NEW_EXPORT NEW_OUTPUT_DIR
```

The destination must not exist and must be outside the inputs. The tool copies the old export to `stage1` and the new export to `stage2`, then adds the union of both `_next/static` trees to each. It rejects symlinks, missing roots, empty static trees, and same-path static collisions with different bytes or file/directory conflicts. On an error after output creation, treat the output as partial and do not deploy it. Inputs are not modified.

## Release gates

1. Serialize releases and prevent automatic or concurrent deploys from bypassing the stages. Review both artifacts and verify old and candidate HTML references and lazy chunks against both stage manifests and bytes. Test mixed-version requests and browser navigation, including offline behavior. Preserve the exact artifacts, deployment configuration and checksums.
2. Deploy `stage1` without rebuilding: old HTML and service worker remain, while both sets of Next static files are present. Wait for confirmed global propagation before proceeding; probes from a few locations are useful evidence, not proof of global convergence.
3. Deploy `stage2` without rebuilding: new HTML and service worker, with the same union of static files. Verify production and monitor. Retain `stage2` as the exact input for the next release, including all older files still needed by cached documents or open tabs.
4. Plan rollback using a compatible artifact containing the same static union. Do not roll back to a bare old manifest after new HTML may have escaped. Define retention and pruning only after accounting for caches, open tabs, offline clients, storage limits and rollback windows.

This covers only `_next/static` paths. Unversioned public assets, route data, HTML, service-worker caches, headers, redirects and runtime configuration can also differ across versions and require their own compatibility analysis. It is not a general guarantee against all version skew. The observed missing chunk demonstrates a skew mechanism, not whether the incident's old HTML came from propagation or caching.

## Artifact capture rehearsal (not a deployment)

`release-manifest.mjs` records relative paths, sizes and SHA-256 hashes of all regular files in a frozen export. It rejects symlinks and empty trees. Create the manifest outside the export, archive the same frozen tree, restore into an empty directory and verify before using it:

```sh
node scripts/release-manifest.mjs create EXPORT MANIFEST.json
tar -C EXPORT -cf EXPORT.tar .
mkdir RESTORED
tar -C RESTORED -xf EXPORT.tar
node scripts/release-manifest.mjs verify RESTORED MANIFEST.json
```

Keep the authenticated manifest digest and archive digest separately with the build ID, commit, tool versions, effective non-secret configuration and eventual Worker version/deployment IDs. Preserve the archive and manifest in authenticated, immutable storage with a tested restore and retention policy. Verification detects changed, added or removed files; it does not authenticate the manifest, prove that Cloudflare deployed those bytes, include runtime configuration, or prevent concurrent mutation. Build once, freeze the data, and deploy the verified restored tree without rebuilding. Record and verify the deployment mapping separately.

A possible future delivery path is a serialized GitHub Actions release job: build once, archive and verify, then deploy the verified staged trees using a narrowly scoped Cloudflare credential. Persist stage1 and stage2 plus their manifests and provenance. GitHub Actions artifacts have finite retention, so they are not by themselves a permanent release store. Disable any parallel Cloudflare Git auto-deploy before enabling such a path, and test storage, restore, locking, preview, failure and rollback first. This repository does not yet implement or activate that path; no credential or build setting is changed by this helper.

The existing Cloudflare Git build uses its own output; an independently rebuilt CI artifact is not evidence of its bytes. The current production export has not been recovered. Stop before stage1 unless a complete, provenance-verified deployed export is obtained. If recovery is impossible, a separately reviewed bootstrap release must explicitly accept the remaining single-stage skew risk and establish a retained baseline; crawling a few paths or matching one hash is not proof of completeness. For stage1-to-stage2, a fixed wait or a few regional probes are evidence only, not proof of global convergence. Do not automate promotion on that basis. A rollback after stage2 must retain its union of static assets; a bare old version can break already-open new pages.

Authenticate the archive digest before extraction and use a trusted archive in an isolated empty directory. Treat any failed capture as partial; do not deploy it.

## Local sequence model (not a deployment)

`tests/release-sandbox.mjs` is a local-only model: it prepares two staged trees and manifests, uses a same-filesystem directory lock, records an intent before changing a text pointer, and refuses promotion without the explicitly simulated gate. Rollback points to stage1, whose static tree contains the union. `pnpm exec vitest run tests/unit/release-sandbox.test.ts` checks the missing gate, held lock, changed bytes, an injected intent state and rollback. A stale lock or intent blocks further operations; this model has no recovery protocol. The manifest is not authenticated and the local directory is not durable or immutable. The simulated gate is not evidence of Cloudflare convergence. This code never deploys and must not be used as a production controller.

## Candidate bootstrap and store

The current Cloudflare-built export is still not recovered. If no complete provenance-verified archive can be found, the only proposed bootstrap is to build once, freeze and archive the exact new baseline, verify a restore, then deploy those same bytes through the eventual single writer after a separate production decision. This first transition is single-stage: old HTML may meet new assets or vice versa. Monitoring and a low-traffic window reduce exposure but do not eliminate it. A native rollback to the unrecovered old version can itself create skew; it is incident response, not a proven union-preserving rollback. Do not label a rebuild or crawl as the old export.

One candidate persistent store is a private R2 bucket with a retention lock on release objects, separate from mutable control state. Cloudflare documents that bucket locks block overwrite and deletion while the rule is active, but administrators can change rules; restrict that control separately and test readback, restoration, retention and access. R2 is not activated for this account and may bill above its free limits. No bucket, policy, token or adapter is configured by this repository.

Before any production cutover, implement and test durable serialization and fencing across crashes and concurrent runners; disable all competing deploy paths; bind every deploy and recovery to authenticated artifact digests and provider version IDs; retain all still-needed static assets across subsequent releases; and define a trustworthy stage1-to-stage2 condition. A fixed delay, sampled probes or this local flag cannot establish global convergence. Without a defensible condition, stop at stage1. Unversioned public assets and other forms of skew remain outside this helper.
