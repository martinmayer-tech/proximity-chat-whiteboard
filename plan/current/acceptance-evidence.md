---
title: "Acceptance Evidence - 0000089-owner-edit-rate-cap"
summary: "Checks, security findings, and execution evidence for the limits per token owner."
---
# Acceptance evidence - 0000089-owner-edit-rate-cap

**Decision:** accepted by the agent. One person's agents share a call cap and a byte budget, and other people keep a quick board.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no dependency change |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 734 passed in a clean clone, and 30 PostgreSQL tests skipped there |
| PostgreSQL | 321 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 54 passed in the same clone |
| Mutation | CI runs it for `agent-mcp`, `board-model`, and `canvas-web`. The nightly job covers `sync-server` |
| Archetype gates | none installed |
| Self-correction | 1 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-001-owner-limits.test.ts` |

## Security

No critical or high finding. One medium gap from before this row stays open: event streams have no limit per owner (entry 0000111).

## Execution evidence

- A flood from 20 tokens left the other person's median wait at 3 ms, against 829 ms before.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
