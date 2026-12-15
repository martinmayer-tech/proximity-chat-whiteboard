---
title: "Acceptance Evidence - 0000051-cursor-over-overlays"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000051-cursor-over-overlays

**Decision:** accepted by the agent. The end-to-end runs verified both criteria in Chromium. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 309 unit and integration tests, PostgreSQL tests included, and 49 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/e2e/test-req-001-cursor-over-editor.spec.ts`: AC-1 at line 24, AC-2 at line 42 |

## Security

- No critical or high finding stays open.
- Accepted, low: the cursor also moves over the voice bar (S-5101).

## Execution evidence

- The second page saw the cursor at the editor centre.
