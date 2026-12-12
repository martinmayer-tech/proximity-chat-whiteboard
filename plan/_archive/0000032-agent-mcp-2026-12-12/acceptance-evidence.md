---
title: "Acceptance Evidence - 0000032-agent-mcp"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000032-agent-mcp

**Decision:** accepted by the agent. Unit, MCP, and child process runs verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. `@modelcontextprotocol/sdk` 1.32.2 and `zod` 4.6.7 are new in `agent-mcp`. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 170 unit and integration tests, PostgreSQL tests included, and 38 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/agent-mcp/test/test-req-001-board-client.test.ts`: AC-1 at line 62, AC-2 at line 86, AC-3 at line 108 |
| REQ-002 | `src/agent-mcp/test/test-req-002-note-tools.test.ts`: AC-1 at line 45, AC-2 at line 90, AC-3 at line 112 |
| REQ-003 | `src/agent-mcp/test/test-req-003-stdio-server.test.ts`: AC-1 at line 43, AC-2 at line 78, AC-3 at line 85 |

## Security

- No critical or high finding.
- Mitigated, medium: the token in output (S-3201), and the token over plain HTTP (S-3202).
- Mitigated, low: bad tool input (S-3203), a stalled API (S-3204), and rights beyond the token (S-3205).

## Execution evidence

- An MCP client added, listed, changed, and deleted a note through the tools. A person on the board saw each change.
- A read token got `read-only` from `add_note`, and a board outside the scope got `out-of-scope`.
- A client started `main.ts` over stdio and listed four tools and the board's notes.
- A revoked token got `unauthorised`, and no byte of stdout or stderr held the token.
- A tool call took a median 1.6 ms against 1.4 ms for the direct route.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 4 files under `docs/`, 7 new in `src/agent-mcp/docs/`, 1 in `src/sync-server/docs/`, and ADR-0024.
- One inline cycle against `writing-standards.md`. It cut `api-index.md` and `architecture-overview.md` under their word limits.
- Final `prose-check.mjs check` exit code: 0.
