---
title: "Acceptance Evidence - 0000098-audit-fixes"
summary: "Checks, security findings, and execution evidence for audit fixes."
---
# Acceptance evidence - 0000098-audit-fixes

**Decision:** accepted by the agent. Calls outlive a token, and failed stores keep every edit.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no dependency change |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 634 passed in a clean clone of the merged code, 10 PostgreSQL tests skipped there |
| PostgreSQL | 238 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 53 passed in the same clone. The verification report explains an earlier failed run |
| Sign-in suite | 7 passed with Keycloak 26.4, before the P3 voice and store fixes. CI runs it again |
| Mutation | CI runs it for `agent-mcp`, `board-model`, and `canvas-web`. The nightly job covers `sync-server` |
| Archetype gates | none installed |
| Self-correction | 1 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1 | `src/canvas-web/e2e-auth/test-req-001-call-outlives-token.spec.ts` |
| REQ-001 | AC-3 | `src/canvas-web/src/test-req-001-answer-timeout.test.ts` |
| REQ-002 | AC-1 | `src/sync-server/test/test-req-002-reset-failure.test.ts`, `src/sync-server/test/test-req-002-unstored-boards.test.ts` |
| REQ-003 | AC-1, AC-2 | `src/canvas-web/src/test-req-003-smooth-board-view.test.ts` |
| REQ-004 | AC-1 | PR 91 ships it, with `src/canvas-web/relay-check/test-req-002-relay-peer-refusal.test.ts` |
| REQ-005 | AC-1 | `src/board-model/test/test-req-005-hostile-notes.test.ts` |

## Security

No critical or high finding stays open. The security report lists each fix.

## Execution evidence

- The verification report holds each observation, and the voice load test history.
