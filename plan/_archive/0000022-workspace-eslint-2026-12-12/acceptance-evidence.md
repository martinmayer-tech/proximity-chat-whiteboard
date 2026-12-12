---
title: "Acceptance Evidence - 0000022-workspace-eslint"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000022-workspace-eslint

**Decision:** accepted by the agent. Command runs verified every criterion except REQ-002 AC-2, which needs the PR check. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. Five new dev tools at exact versions, recorded in ADR-0013 and the design |
| Requirement coverage | Pass. REQ-001 and REQ-002 each have command checks in the build log |
| Lint | Pass. `pnpm run lint` exits 0 with zero warnings |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 94 unit and integration tests with 4 PostgreSQL tests skipped, and 22 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `pnpm run lint` on the branch, and with a probe file that breaks `no-unused-vars` |
| REQ-002 | `.github/workflows/app-ci.yml:40` step `Lint`, and the PR check |

## Security

- No critical, high, or medium finding.
- Mitigated, low: new dev dependencies (S-801) and the new CI step (S-802).
- `pnpm audit --prod` and `pnpm audit --dev` found no known vulnerabilities.

## Execution evidence

- The lint run found 2 issues in shipped code, both in `src/canvas-web/src/App.tsx`. Each marks a deliberate pattern, so each has a scoped disable with its reason at lines 150 and 176.
- A probe file with an unused variable made the command exit 1 and name the rule.
- Not-verifiable: REQ-002 AC-2. The PR check runs after the push.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 5 files under `docs/` and the ADRs 0012 and 0013.
- One inline cycle against `writing-standards.md`. It made 2 edits: one removed a version history line, and one moved a new heading into the system summary.
- Final `prose-check.mjs check` exit code: 0.
