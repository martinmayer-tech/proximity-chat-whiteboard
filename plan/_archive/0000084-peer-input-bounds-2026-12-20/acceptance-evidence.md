---
title: "Acceptance Evidence - 0000084-peer-input-bounds"
summary: "Checks, security findings, and execution evidence for the peer and agent response bounds."
---
# Acceptance evidence - 0000084-peer-input-bounds

**Decision:** accepted by the agent. Peer names, ids, and note positions stay inside fixed limits, and `agent-mcp` bounds what the server sends.

## Checks

| Check | Result |
|-------|--------|
| Library audit | `pnpm audit`: no known vulnerabilities |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 472 passed in a clean clone, 10 PostgreSQL tests skipped. With PostgreSQL, `sync-server` passed 183 of 183 |
| E2E | 53 passed in a clean clone |
| Mutation | `board-model` 93.63% (floor raised to 93), `agent-mcp` 74.35% (floor raised to 74) |
| Archetype gates | none installed |
| Self-correction | 3 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2 | `src/board-model/test/test-req-001-peer-value-bounds.test.ts` |
| REQ-002 | AC-1, AC-2 | `src/agent-mcp/test/test-req-002-agent-response-bounds.test.ts` |

## Security

No critical or high finding. The review confirmed that the removed anchor check could not fail.

## Execution evidence

- A 9 MiB body gave `bad-response`, and a body of exactly 8 MiB parsed.
- A write at x 2e9 threw, and a stored far note dropped out of `listNotes`.
- Not verifiable before merge: the CI run on the PR.

## Docs edit pass

4 changed docs, 1 cycle, 2 changes, prose-check exit 0.
