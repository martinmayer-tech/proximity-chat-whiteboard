---
title: "Acceptance Evidence - 0000029-bundle-split"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000029-bundle-split

**Decision:** accepted by the agent. Unit, build, and browser runs verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 133 unit and integration tests with 4 PostgreSQL tests skipped, and 38 end-to-end tests. A first run without `PW_CHROMIUM_PATH` could not start Chromium |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 1 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-chunk-groups.test.ts`: AC-1 at line 17, AC-2 at line 23, AC-3 at line 29 |
| REQ-002 | `src/canvas-web/src/test-req-002-renderers-on-demand.test.ts`: AC-1 at line 16, AC-2 at line 25 |
| REQ-003 | `src/canvas-web/e2e/test-req-003-split-page-board.spec.ts`: AC-1 at line 15, AC-2 at line 34 |

## Security

- No critical or high finding.
- Mitigated, low: more script files under the same policy (S-2901).
- Accepted, low: a full build inside the unit run (S-2902).

## Execution evidence

- The production build emits `react`, `sync`, and `auth` chunks, and no chunk passes 500 000 bytes.
- The built page preloads no PixiJS renderer chunk.
- Two split built pages synced a note with no policy violation.
- A PixiJS chunk group failed both build tests, and the unsplit build failed REQ-003 AC-1.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 6 in `src/canvas-web/docs/`, and ADR-0021.
- One inline cycle against `writing-standards.md`. It shortened one registry row.
- Final `prose-check.mjs check` exit code: 0.
