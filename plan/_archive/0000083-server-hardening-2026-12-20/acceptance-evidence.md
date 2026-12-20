---
title: "Acceptance Evidence - 0000083-server-hardening"
summary: "Checks, security findings, and execution evidence for the sync-server hardening."
---
# Acceptance evidence - 0000083-server-hardening

**Decision:** accepted by the agent. Edits stay atomic with resets, expired tokens lose their sockets, and server resources stay bounded.

## Checks

| Check | Result |
|-------|--------|
| Library audit | `pnpm audit`: no known vulnerabilities |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 450 passed in a clean clone, 10 PostgreSQL tests skipped. With PostgreSQL, `sync-server` passed 183 of 183 |
| E2E | 53 passed in a clean clone |
| Coverage | `canvas-web` branches 56.37% against a 55% floor |
| Archetype gates | none installed |
| Self-correction | 3 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2 | `src/sync-server/test/test-req-001-acknowledged-edits.test.ts` |
| REQ-002 | AC-1 | `src/sync-server/test/test-req-002-token-expiry.test.ts` |
| REQ-002 | AC-2 | `src/canvas-web/src/test-req-002-token-expiry-recovery.test.ts`, `src/canvas-web/src/test-req-002-close-handlers.test.ts` |
| REQ-003 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-003-bounded-resources.test.ts` |

## Security

No critical or high finding. The review found one low race in `forget`, and a test now covers the fix.

## Execution evidence

- A 2 s person token closed its socket with 4401 `token-expired`.
- An edit during a reset returned 409 and left the document unchanged.
- Not verifiable before merge: the CI run on the PR.

## Docs edit pass

4 changed docs, 1 cycle, 4 changes, prose-check exit 0.
