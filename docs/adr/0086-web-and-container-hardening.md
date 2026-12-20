---
title: "ADR 0086: Web and container hardening"
summary: "Image builds need a sync URL. Images pin digests, the web image runs unprivileged, compose locks the app containers, and Dependabot watches dependencies."
status: "proposed"
component: "canvas-web"
version: "0.69.0"
---
# ADR-0086 - Web and container hardening

**Feature:** 0000086-web-and-container-hardening
**Decided by:** agent
**Date:** 2026-12-20T23:21:15Z

## Context

The seventh-goal audit (ADR-0080) found build and image gaps. An image built without a sync URL let the page connect to any host on port 1234. Images floated on tags. The web image ran nginx as root, and compose granted every default capability. No tool proposed dependency updates.

## Decision

- The web Dockerfile stops when `VITE_SYNC_URL` is empty. Compose passes `ws://localhost:1234` by default. Dev and test builds keep the page-host fallback.
- Images pin `@sha256:` digests. `node` and `nginx-unprivileged` pull from the ECR public mirror. `postgres` and `coturn` pin Docker Hub digests. Keycloak keeps its tag, because the proxy refuses `quay.io` here.
- The web image serves from `nginx-unprivileged` as user 101.
- Compose runs `canvas-web` and `sync-server` read-only, with all capabilities dropped, `no-new-privileges`, and a `/tmp` tmpfs.
- Dependabot watches npm, GitHub Actions, and Docker weekly. Every `app-ci.yml` job sets a timeout.
- `frame-ancestors` already travels as a header (ADR-0017), so this row adds nothing there.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Fail every build without a sync URL | One rule | Breaks dev and e2e builds that serve from the page host | Image builds are the deployable artefact |
| Keep `nginx:alpine` and add `USER` | Same image | Needs rewritten paths for pid and cache files | The unprivileged image already does this |
| Renovate | Richer rules | Another app to install | Dependabot runs on GitHub with no install |

## Consequences

**Positive:**
- No deployable image connects to arbitrary hosts, runs as root, or drifts with a tag.

**Negative:**
- Digest pins need weekly update PRs.

**Risks:**
- Keycloak still floats on its tag until Dependabot pins it.
