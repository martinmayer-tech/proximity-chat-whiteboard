---
title: "Discovery - 0000032-agent-mcp"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000032-agent-mcp

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventeen shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 18` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.17.0`. `sync-server` is at `0.13.0`.
- Prior features (`plan/_archive/`): 0000001 to 0000007, and 0000022 to 0000031.
- Constraining ADRs (unless superseded): ADR-0022 (agent tokens) and ADR-0023 (note routes and event stream).
- Component / data-ownership map (`docs/`): `sync-server` owns each board document. Agents reach notes only through its routes.
- `src/sync-server/docs/openapi.yaml` lists four note routes: `listNotes`, `createNote`, `updateNote`, and `deleteNote`.
- No route lists the boards in a token's scope. The scope sits inside the token.
- The north star Limits name the MCP SDK with zod. `@modelcontextprotocol/sdk` 1.32.2 is the latest release and accepts zod 4.
- A probe in the scratchpad ran `McpServer.registerTool` with zod 4 shapes over `InMemoryTransport`. The SDK refused bad input with `isError` true.
- The SDK ships `StdioServerTransport` and `StdioClientTransport`.
- `sync-server/test/agent-harness.ts` starts a real server with agent tokens on and a stand-in issuer.
- Open backlog: 0000033 (token page in `canvas-web`), outside this row.
