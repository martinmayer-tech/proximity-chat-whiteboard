---
title: "Acceptance Evidence - 0000086-web-and-container-hardening"
summary: "Checks, security findings, and execution evidence for the locked images and dependency watch."
---
# Acceptance evidence - 0000086-web-and-container-hardening

**Decision:** accepted by the agent. Image builds need a sync URL, images pin digests, app containers run locked and unprivileged, and Dependabot watches dependencies.

## Checks

| Check | Result |
|-------|--------|
| Library audit | `pnpm audit`: no known vulnerabilities |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 490 passed in a clean clone, 10 PostgreSQL tests skipped |
| E2E | 53 passed in a clean clone |
| Archetype gates | none installed |
| Self-correction | 2 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/canvas-web/src/test-req-001-locked-images.test.ts`, the App CI `compose` job |
| REQ-002 | AC-1, AC-2 | `src/canvas-web/src/test-req-002-dependency-watch.test.ts` |

## Security

No critical or high finding. The review traced every nginx and `sync-server` write path to `/tmp`.

## Execution evidence

- Digests came from registry reads on this host: the ECR public mirror for `node` and `nginx-unprivileged`, and Docker Hub for `postgres` and `coturn`.
- Not verifiable before merge: the App CI `compose` job, which builds the images and checks the web user id.

## Docs edit pass

4 changed docs, 1 cycle, 4 changes, prose-check exit 0.
