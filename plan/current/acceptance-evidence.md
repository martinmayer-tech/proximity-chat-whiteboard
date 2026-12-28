---
title: "Acceptance Evidence - 0000081-archive-retention"
summary: "Checks, security findings, and execution evidence for the archive limit."
---
# Acceptance evidence - 0000081-archive-retention

**Decision:** accepted by the agent. Each reset leaves at most 9 archived states per board, and earlier days survive a burst.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no dependency change |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 727 passed in a clean clone, and 30 PostgreSQL tests skipped there |
| PostgreSQL | 314 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 54 passed in the same clone |
| Mutation | CI runs it for `agent-mcp`, `board-model`, and `canvas-web`. The nightly job covers `sync-server` |
| Archetype gates | none installed |
| Self-correction | 1 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-001-archive-limit.test.ts`, `src/sync-server/test/test-req-001-storage-faults.test.ts` |

## Security

No critical, high, or medium finding. One low risk stays open: resets forced on 7 separate days push out older states.

## Execution evidence

- PostgreSQL 16 ran every case, with days on both sides of a local midnight.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
