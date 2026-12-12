---
title: "Acceptance Evidence - 0000025-board-size-cap"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000025-board-size-cap

**Decision:** accepted by the agent. Unit and integration runs verified every criterion. No critical or high security finding is open. The cap mitigates S-103.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 and REQ-002 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 110 unit and integration tests with 4 PostgreSQL tests skipped, and 23 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-size-check.test.ts`: AC-1 at line 32, AC-2 at line 44, AC-3 at line 52 |
| REQ-002 | `src/sync-server/test/test-req-002-size-refusal.test.ts`: AC-1 and AC-2 at line 56. AC-3 by the existing `sync-server` and end-to-end tests |

## Security

- No critical or high finding.
- Mitigated, medium: unbounded board growth (S-103).
- Accepted, low: CPU for the measure near the cap (S-1101), and many full boards (S-1102).

## Execution evidence

- A real server with a cap of 20000 bytes refused the writer once the board neared the cap. The watcher's board stayed within the cap.
- The refusal logged one `refused` line with the board name and reason.
- The client sees reason `board-too-large` with code 1000, because Hocuspocus 4 closes the document, not the socket.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 4 in `src/sync-server/docs/`, and ADR-0016.
- One inline cycle against `writing-standards.md`. It made no edit.
- Final `prose-check.mjs check` exit code: 0.
