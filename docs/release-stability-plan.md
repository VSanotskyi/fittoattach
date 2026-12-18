# Release stability: deferred plan

Status (18 December 2026): the full two-stage release process is deferred. The temporary availability risk is accepted for now, not eliminated. Reassess it when evidence or availability needs change.

## What is known

An older page can reference a JavaScript file that a newer deployment no longer serves, producing a 404 and potentially breaking the page or tool. The observed version-skew mechanism is reproducible, but the source of the old HTML in the incident and the frequency of the problem are not established. This observation is not evidence of data loss.

The exact artifact deployed in production has not been recovered. Rebuilding old source or collecting pages does not prove an export is identical or complete.

[Draft PR #88](https://github.com/VSanotskyi/fittoattach/pull/88) contains staging and integrity helpers and a local sequence model. They are not connected to the real Cloudflare deployment path, artifact store or convergence gate. CI and Workers Builds passed for head `321198f`, but those checks do not prove the two-stage process works in production. Do not treat the draft as a completed mitigation.

## Interim practice

Before a release, check CI and critical scenarios in a test environment. Afterward, manually smoke-test the main tools and monitor error reports and static-file 404s. Establish and test the procedure for returning to the previous version in a test environment before it is needed.

These practices help detect and respond to issues; they do not guarantee that an old tab works while a release propagates. A rollback also needs verification and is not proof that version skew is absent.

## When to revisit

Reprioritize if post-release 404s or failures recur, active usage grows, or higher availability is needed. Record frequency, impact and conditions before deciding; unknown frequency is not zero risk.

## Future implementation

### 1. Establish the baseline

Recover the exact current production artifact with verifiable provenance if possible. If it cannot be obtained, design a cautious first transition separately and record its one-time skew risk. A rebuild is not proof of identical production bytes.

### 2. Retain exact release artifacts

Capture the actual deployed artifacts for future releases with verifiable integrity and provenance. Choose a store and budget; define access controls, retention, protection against alteration or deletion, independent recovery and a tested restore procedure. Diagnostic CI artifacts are not automatically copies of Cloudflare production. R2 is one option, not an activated or selected store.

### 3. Serialize the release path

Use one serialized deployment path, preventing overlapping or bypassing releases. Stage 1 serves old HTML with the union of old and new assets; stage 2 serves new HTML with the same union. Account for all required JavaScript, CSS, fonts and other dependencies, and reject conflicting paths. Rollback must preserve assets needed by both versions.

### 4. Gate and test promotion

Define a documented readiness signal or an explicit decision on residual risk before stage 2. A fixed delay or a probe from one location does not prove global convergence. In a test environment exercise both directions of skew, interrupted and repeated runs, conflicts, restore and union-preserving rollback against the real deployment adapter.

### 5. Decide on production separately

Review test results and remaining risks before deciding whether to deploy the process to the live site. A local simulation is not evidence of Cloudflare behavior and does not establish zero risk.

Reference: [Cloudflare version skew](https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/).
