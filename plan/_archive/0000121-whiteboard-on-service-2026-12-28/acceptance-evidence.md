---
title: "Acceptance Evidence - 0000121-whiteboard-on-service"
summary: "Checks, security findings, and execution evidence for the whiteboard on the proximity service."
---
# Acceptance evidence - 0000121-whiteboard-on-service

**Decision:** accepted by the agent. Board voice runs on the service, and each old behaviour kept a test or has a reason to go.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no new version enters the lockfile |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 1317 passed in a clean clone, and 35 PostgreSQL tests skipped there |
| PostgreSQL | 391 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 59 passed in the same clone |
| Mutation | CI runs it for every package but `sync-server`, which the nightly job covers |
| Archetype gates | none installed |
| Self-correction | 3 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1 | `src/sync-server/test/test-req-001-space-tickets.test.ts`, `src/sync-server/test/test-req-003-agents-out-of-voice.test.ts` |
| REQ-001 | AC-2 | `src/sync-server/test/test-req-001-real-space.test.ts`, `src/canvas-web/e2e-voice/test-req-001-removed-member.spec.ts` |
| REQ-002 | AC-1 | `src/canvas-web/e2e-voice/test-req-003-voice-core.spec.ts`, `src/canvas-web/e2e-voice/test-req-003-voice-range.spec.ts` |
| REQ-002 | AC-2 | `src/canvas-web/e2e-voice/test-req-001-voice-roster.spec.ts` |
| REQ-002 | AC-3 | `src/canvas-web/src/test-req-002-voice-build.test.ts`, `src/canvas-web/e2e/test-req-002-voice-off.spec.ts` |
| REQ-003 | AC-1 | `src/sync-server/test/test-req-003-stack-voice.test.ts` |
| REQ-003 | AC-2 | `src/canvas-web/e2e-voice/` |

## Security

The reviews found no way for a non-member to get a ticket. The agent fixed all 7 findings, with a test for each. One known limit stays, in `src/sync-server/docs/risk.md`.

## Execution evidence

- The voice suite played a known sound in one page and measured it in the others.
- The `compose` job of CI got a ticket from inside the running `sync-server` container.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
