---
title: "Acceptance Evidence - 0000079-idle-board-unload"
summary: "Checks, security findings, and execution evidence for the unload of idle boards."
---
# Acceptance evidence - 0000079-idle-board-unload

**Decision:** accepted by the agent. Idle boards leave memory, unstored boards stay, and tests now hold both.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no dependency change |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 745 passed in a clean clone, and 30 PostgreSQL tests skipped there |
| PostgreSQL | 326 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 54 passed in the same clone |
| Mutation | CI runs it for `agent-mcp`, `board-model`, and `canvas-web`. The nightly job covers `sync-server` |
| Archetype gates | none installed |
| Self-correction | 0 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-001-idle-unload.test.ts` |

## Security

No finding. The row adds no route and no input.

## Execution evidence

- A probe of 10,387 random visits left no board loaded.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
