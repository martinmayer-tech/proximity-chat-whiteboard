---
title: "Acceptance Evidence - 0000035-api-edge-fixes"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000035-api-edge-fixes

**Decision:** accepted by the agent. Integration runs on a real server verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-004 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 188 unit and integration tests, PostgreSQL tests included, and 41 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-api-fallback.test.ts`: AC-1 at line 12, AC-2 at line 32, AC-3 at line 43 |
| REQ-002 | `src/sync-server/test/test-req-002-header-case.test.ts`: AC-1 at line 20, AC-2 at line 30, AC-3 at line 38 |
| REQ-003 | `src/sync-server/test/test-req-003-memory-boards.test.ts`: AC-1 at line 62, AC-2 at line 70, AC-3 at line 85 |
| REQ-004 | `src/agent-mcp/test/test-req-004-mcp-url-rules.test.ts`: AC-1 at line 18, AC-2 at line 24, AC-3 at line 33 |

## Security

- No critical or high finding.
- Mitigated, medium: base URLs with credentials or a query (S-3504).
- Mitigated, low: the welcome text on unknown paths (S-3501), and lost memory boards (S-3502).
- Accepted, low: the memory map never shrinks (S-3503).

## Execution evidence

- The pass 1 probe now gets JSON 404 on unknown `/api` paths and 405 on `POST /healthz`. It got 200 with the welcome text before.
- `Application/JSON` gets 201, and `bearer` gets 200. Both failed before.
- A note posted to a board with no person on it shows in the next list. The list came back empty before.
- `readConfig` refuses a query, a fragment, and credentials, and keeps a path prefix.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 4 in `src/sync-server/docs/`, 2 in `src/agent-mcp/docs/`, and ADR-0027.
- One inline cycle against `writing-standards.md`. It cut `api-index.md` and `architecture-overview.md` under their word limits.
- Final `prose-check.mjs check` exit code: 0.
