---
title: "Acceptance Evidence - 0000031-agent-api"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000031-agent-api

**Decision:** accepted by the agent. Unit, HTTP, and WebSocket runs verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. `ws` 8.23.2 moved to runtime. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 161 unit and integration tests, PostgreSQL tests included, and 38 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-api-rules.test.ts`: AC-1 at line 5, AC-2 at line 15, AC-3 at line 31 |
| REQ-002 | `src/sync-server/test/test-req-002-note-routes.test.ts`: AC-1 at line 34, AC-2 at line 67, AC-3 at line 96 |
| REQ-003 | `src/sync-server/test/test-req-003-event-stream.test.ts`: AC-1 at line 41, AC-2 at line 61, AC-3 at line 71 |

## Security

- No critical or high finding.
- Mitigated, medium: out-of-scope and read-only edits (S-3101), and the size cap (S-3102).
- Accepted, medium: the cost of a board copy per edit (S-3103).
- Mitigated, low: large stream frames (S-3104), browser calls (S-3105), note text in logs (S-3106), and streams after revoke (S-3107).

## Execution evidence

- An agent added, listed, changed, and deleted a note over HTTP. A person on the board saw each edit within 19 ms.
- A read token listed notes, and its `POST` got 403 `read-only`.
- An edit past a 20000-byte cap got 413, and the board kept its notes.
- A stream sent the notes on open, sent a change in 102 ms, and closed in 2 ms on revoke.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 6 in `src/sync-server/docs/`, `openapi.yaml`, and ADR-0023.
- One inline cycle against `writing-standards.md`. It shortened three index rows.
- Final `prose-check.mjs check` exit code: 0.
