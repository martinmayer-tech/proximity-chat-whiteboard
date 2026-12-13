---
title: "Acceptance Evidence - 0000063-zoomed-out-controls"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000063-zoomed-out-controls

**Decision:** accepted by the agent. A unit run and a browser run verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 280 unit and integration tests, PostgreSQL tests included, and 46 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-delete-button-rule.test.ts`: AC-1 at line 7, AC-2 at line 17 |
| REQ-002 | `src/canvas-web/e2e/test-req-002-zoomed-out-drag.spec.ts`: AC-1 at line 16 |

## Security

- No critical or high finding stays open.
- Accepted, low: delete still has no undo (S-6301).

## Execution evidence

- At zoom 0.1, a drag from a selected note's centre moves the note in Chromium. The same drag hit the delete button before.
