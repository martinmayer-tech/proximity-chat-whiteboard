---
title: "Acceptance Evidence - 0000115-proximity-server"
summary: "Checks, security findings, and execution evidence for the proximity service and its SDK."
---
# Acceptance evidence - 0000115-proximity-server

**Decision:** accepted by the agent. Two apps can share one service, with Keycloak sign-in, voice, and text.

## Checks

| Check | Result |
|-------|--------|
| Library audit | `pnpm audit` found nothing |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 1263 passed in a clean clone, and 35 PostgreSQL tests skipped there |
| PostgreSQL | CI runs them. Only two stack tests of `sync-server` changed |
| E2E | 54 passed in the same clone |
| Mutation | CI runs it for every package but `sync-server`, which the nightly job covers |
| Archetype gates | none installed |
| Self-correction | 3 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1 | `src/proximity-server/test/test-req-001-token-check.test.ts` |
| REQ-001 | AC-2 | `src/proximity-server/test/test-req-001-routes.test.ts`, `src/proximity-server/test/test-req-001-upgrade.test.ts` |
| REQ-002 | AC-1, AC-2 | `src/proximity-server/test/test-req-002-tickets.test.ts`, `src/proximity-server/test/test-req-002-ticket-routes.test.ts` |
| REQ-003 | AC-1, AC-2 | `src/proximity-server/test/test-req-003-presence.test.ts`, `src/proximity-server/test/test-req-003-limits.test.ts` |
| REQ-004 | AC-1 | `src/proximity-server/livekit-check/`, `src/proximity-client/e2e/test-req-006-voice.spec.ts` |
| REQ-004 | AC-2 | `src/proximity-server/test/test-req-004-voice-places.test.ts`, `src/proximity-server/test/test-req-004-audio-sweep.test.ts` |
| REQ-005 | AC-1, AC-2 | `src/proximity-server/test/test-req-005-messages.test.ts` |
| REQ-006 | AC-1, AC-2 | `src/proximity-client/e2e/test-req-006-sample-page.spec.ts` |
| REQ-007 | AC-1 | `src/proximity-server/scripts/stack-smoke.ts` in the `compose` job |

## Security

The reviews found no way into a space without a ticket. The agent fixed every confirmed finding, with a test for each.

## Execution evidence

- The browser tests played a known sound and measured the ear levels in the other page.
- The service review measured the load, the removal, and the return after a restart.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
