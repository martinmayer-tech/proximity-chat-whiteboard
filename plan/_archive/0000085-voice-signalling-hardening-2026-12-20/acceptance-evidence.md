---
title: "Acceptance Evidence - 0000085-voice-signalling-hardening"
summary: "Checks, security findings, and execution evidence for the voice signal bounds."
---
# Acceptance evidence - 0000085-voice-signalling-hardening

**Decision:** accepted by the agent. Stale answers drop, queued candidates stop at 64, and each peer gets 3 rebuilds in 60 s.

## Checks

| Check | Result |
|-------|--------|
| Library audit | `pnpm audit`: no known vulnerabilities |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 482 passed in a clean clone, 10 PostgreSQL tests skipped. With PostgreSQL, `sync-server` passed 183 of 183 |
| E2E | 53 passed in a clean clone |
| Mutation | `canvas-web` 63.44%, floor raised to 63 |
| Archetype gates | none installed |
| Self-correction | 3 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2 | `src/canvas-web/src/test-req-001-signal-bounds.test.ts` |
| REQ-002 | AC-1, AC-2 | `src/canvas-web/src/test-req-002-rebuild-budget.test.ts` |

## Security

No critical or high finding. The review found an offer flood that bypassed the budget, and a test now covers the fix.

## Execution evidence

- 200 queued candidates gave 64 applied ones.
- 10 fresh offers gave 3 rebuilds, and the current link stayed open.
- Not verifiable before merge: the CI run on the PR.

## Docs edit pass

2 changed docs, 1 cycle, 3 changes, prose-check exit 0.
