---
title: "Acceptance Evidence - 0000046-editor-input-fixes"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000046-editor-input-fixes

**Decision:** accepted by the agent. Unit runs, browser runs, and the pass 2 probes verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 245 unit and integration tests, PostgreSQL tests included, and 45 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-refusal-sign-out.test.ts`: AC-1 at line 6, AC-2 at line 10 |
| REQ-002 | `src/canvas-web/e2e/test-req-002-composing-keys.spec.ts`: AC-1 at line 26, AC-2 at line 33 |
| REQ-003 | `src/canvas-web/e2e/test-req-003-delete-after-edit.spec.ts`: AC-1 at line 34, AC-2 at line 44 |

## Security

- No critical or high finding stays open.
- Mitigated, low: a refused origin signed the person out (S-4601).
- Accepted, low: sign-out now needs `unauthorised` (S-4602).
- Mitigated, low: a composing Enter committed half-built words (S-4603).

## Execution evidence

- The refusal probe got `origin-not-allowed` with no sign-out call. Before, the page called `onRefused`.
- The input method probe kept the editor open after a composing Enter with key code 229.
- The focus probe found the canvas focused after Enter, and Delete removed the note.
