---
title: "Acceptance Evidence - 0000027-note-deletion"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000027-note-deletion

**Decision:** accepted by the agent. Unit and browser runs verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 122 unit and integration tests with 4 PostgreSQL tests skipped, and 31 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/board-model/test/test-req-001-delete-note.test.ts`: AC-1 at line 12, AC-2 at line 22, AC-3 at line 35 |
| REQ-002 | `src/canvas-web/src/test-req-002-note-selection.test.ts`: AC-1 at line 10, AC-2 at line 19, AC-3 at line 26 |
| REQ-003 | `src/canvas-web/e2e/test-req-003-delete-in-browser.spec.ts`: AC-1 at line 42, AC-2 at line 71, AC-3 at lines 83 and 100 |

## Security

- No critical or high finding.
- Mitigated, low: a stray Backspace (S-2702).
- Accepted, low: anyone on a board can delete any note, with no undo (S-2701).

## Execution evidence

- Two browsers on one board: 10 deletions by Delete and Backspace each reached the second browser, with a p95 of 66 ms.
- The **Delete note** button removed the note, and the empty board hint returned.
- Escape and a press on empty board cleared the outline, and Backspace then left the note.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 2 files under `docs/`, 4 in `src/board-model/docs/`, 4 in `src/canvas-web/docs/`, and ADR-0019.
- One inline cycle against `writing-standards.md`. It made no edit.
- Final `prose-check.mjs check` exit code: 0.
