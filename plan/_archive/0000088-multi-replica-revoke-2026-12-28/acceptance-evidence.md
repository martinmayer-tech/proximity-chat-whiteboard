---
title: "Acceptance Evidence - 0000088-multi-replica-revoke"
summary: "Checks, security findings, and execution evidence for the shared revoke."
---
# Acceptance evidence - 0000088-multi-replica-revoke

**Decision:** accepted by the agent. A revoke or a removal holds on every server of the database, also after a lost link.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no dependency change |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 756 passed in a clean clone, and 35 PostgreSQL tests skipped there |
| PostgreSQL | 342 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 54 passed in the same clone |
| Mutation | CI runs it for `agent-mcp`, `board-model`, and `canvas-web`. The nightly job covers `sync-server` |
| Archetype gates | none installed |
| Self-correction | 0 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-001-shared-revoke.test.ts` |
| REQ-002 | AC-1, AC-3 | `src/sync-server/test/test-req-001-shared-revoke.test.ts`, `src/sync-server/test/test-req-002-check-all.test.ts` |
| REQ-002 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-002-revoke-recovery.test.ts` |

## Security

No critical, high, or medium finding. A pooler in transaction mode would drop the notices, and the docs say so.

## Execution evidence

- Two servers on one database closed a revoked agent and a removed member within a second.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
