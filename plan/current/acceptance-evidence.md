---
title: "Acceptance Evidence - 0000028-failure-messages"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000028-failure-messages

**Decision:** accepted by the agent. Unit and browser runs verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 128 unit and integration tests with 4 PostgreSQL tests skipped, and 36 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-notice-rules.test.ts`: AC-1 at line 12, AC-2 at line 26, AC-3 at lines 34 and 49, the start limit at lines 55 and 72 |
| REQ-002 | `src/canvas-web/e2e/test-req-002-refused-banner.spec.ts`: AC-1 at line 12, AC-2 at line 30 |
| REQ-003 | `src/canvas-web/e2e/test-req-003-board-start-message.spec.ts`: AC-1 at line 20, AC-2 at line 34, AC-3 at line 48 |

## Security

- No critical or high finding.
- Mitigated, low: server text in the page (S-2801), and edits that stay on the device unseen (S-2803).
- Accepted, low: the refusal reason in the console (S-2802).

## Execution evidence

- A page at `localhost` met an origin refusal. The banner named the address within 2 seconds and stayed.
- A page with no canvas context showed the start message, and the page logged no uncaught error.
- A page with WebGL blocked drew the board in 2D and took a note.
- A lost WebGL context showed the stop message, which went when the context returned.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 5 in `src/canvas-web/docs/`, and ADR-0020.
- One inline cycle against `writing-standards.md`. It made no edit.
- Final `prose-check.mjs check` exit code: 0.
