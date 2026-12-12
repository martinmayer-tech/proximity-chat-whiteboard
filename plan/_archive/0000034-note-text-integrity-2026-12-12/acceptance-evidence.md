---
title: "Acceptance Evidence - 0000034-note-text-integrity"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000034-note-text-integrity

**Decision:** accepted by the agent. Unit runs on synced replicas and two-browser runs verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 176 unit and integration tests, PostgreSQL tests included, and 41 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/board-model/test/test-req-001-surrogate-safe-text.test.ts`: AC-1 at line 26, AC-2 at line 35, AC-3 at line 47 |
| REQ-002 | `src/board-model/test/test-req-002-merged-text-edit.test.ts`: AC-1 at line 18, AC-2 at line 32, AC-3 at line 48 |
| REQ-003 | `src/canvas-web/e2e/test-req-003-editor-keeps-edits.spec.ts`: AC-1 at line 47, AC-2 at line 59, AC-3 at line 71 |

## Security

- No critical or high finding.
- Mitigated, low: split surrogate pairs (S-3401), and editor commits over other edits (S-3402).
- Accepted, low: relative positions held by an open editor (S-3403).

## Execution evidence

- A swap from 😀 to 😁 reached a second browser intact. Against the old `board-model`, it arrived as two U+FFFD characters.
- An editor closed without typing kept another browser's edit made while it was open.
- 20000 random emoji edits matched on three replicas each. 20000 concurrent edit pairs converged, and 15463 disjoint pairs kept both edits.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 2 files under `docs/`, 3 in `src/board-model/docs/`, 2 in `src/canvas-web/docs/`, and ADR-0026.
- One inline cycle against `writing-standards.md`. It cut `architecture-overview.md` under its word limit.
- Final `prose-check.mjs check` exit code: 0.
