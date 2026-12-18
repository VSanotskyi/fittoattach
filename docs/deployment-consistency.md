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
