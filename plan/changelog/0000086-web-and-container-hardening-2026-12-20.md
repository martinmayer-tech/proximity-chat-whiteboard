# Changelog (0000086-web-and-container-hardening, 20 DEC 2026)

**Feature:** Web and container hardening
**Version:** 0.69.0
**PR:** [#78](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/78). The north-star skill sets the link in its post-merge commit

## What changed

- The web image build stops when `VITE_SYNC_URL` is empty. Compose passes `ws://localhost:1234` by default.
- Images pin digests, except Keycloak. `node` and `nginx-unprivileged` pull from the ECR public mirror.
- The web image serves from `nginx-unprivileged` as user 101.
- Compose runs `canvas-web` and `sync-server` read-only, with no capabilities, `no-new-privileges`, and a `/tmp` tmpfs.
- Dependabot watches npm, Actions, Docker, and compose each week.
- Every App CI job sets a timeout. The compose job checks that the web container runs unprivileged.

## Why

The seventh goal asks for security throughout (ADR-0080). Builds, images, and dependencies had gaps (ADR-0086).

## Deviations

- `frame-ancestors` already travelled as a header (ADR-0017), so that roadmap item needed no change.
- Keycloak keeps its tag, because the proxy here refuses `quay.io`.

## Validation results

- A clean clone passed 490 unit tests, 53 e2e tests, and `pnpm audit`.
- The App CI `compose` job builds and runs the locked images.

## Skipped phases

None
