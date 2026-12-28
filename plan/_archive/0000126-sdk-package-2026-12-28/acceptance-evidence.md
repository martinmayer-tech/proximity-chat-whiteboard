---
title: "Acceptance Evidence - 0000126-sdk-package"
summary: "Checks, security findings, and execution evidence for the SDK package."
---
# Acceptance evidence - 0000126-sdk-package

**Decision:** accepted by the agent. A project outside the workspace installs the SDK from one file, passes strict type checks, and builds.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no new version enters the lockfile |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 1463 passed in a clean clone, and 35 PostgreSQL tests skipped there |
| PostgreSQL | 466 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 59 passed in the same clone |
| Mutation | CI runs it for every package but `sync-server`, which the nightly job covers |
| Archetype gates | none installed |
| Self-correction | 1 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1 | `src/proximity-client/test/test-req-001-package.test.ts` |
| REQ-001 | AC-2 | `src/proximity-client/package-check/` |
| REQ-001 | AC-3 | `src/proximity-client/package-check/` |
| REQ-002 | AC-1 | `src/proximity-client/test/test-req-002-app-guide.test.ts` |

## Security

The package holds no secret and no test hook, and nothing publishes it.

## Execution evidence

- `package-check` installed the packed file with npm in a folder outside the workspace.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
