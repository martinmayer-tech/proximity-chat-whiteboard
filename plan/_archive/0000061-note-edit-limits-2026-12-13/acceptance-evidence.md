---
title: "Acceptance Evidence - 0000061-note-edit-limits"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000061-note-edit-limits

**Decision:** accepted by the agent. Unit runs and three pass 3 probes verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 274 unit and integration tests, PostgreSQL tests included, and 45 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/board-model/test/test-req-001-overlong-note.test.ts`: AC-1 at line 23, AC-2 at line 35 |
| REQ-002 | `src/board-model/test/test-req-002-single-walk.test.ts`: AC-1 at line 19, AC-2 at line 27 |
| REQ-003 | `src/board-model/test/test-req-003-single-commit.test.ts`: AC-1 at line 6 |
| REQ-004 | `src/board-model/test/test-req-004-embed-same-text.test.ts`: AC-1 at line 6 |
| REQ-005 | `src/board-model/test/test-req-005-line-ends.test.ts`: AC-1 at line 10, AC-2 at line 21 |

## Security

- No critical or high finding stays open.
- Accepted, low: a merged note can keep its length past 2,000 characters (S-6101).
- Accepted, low: the item walk reads Yjs item fields (S-6102).

## Execution evidence

- The pass 3 probes now land a shorter commit on a merged note. A second commit writes nothing, and 64,000 items open in 10 ms.
