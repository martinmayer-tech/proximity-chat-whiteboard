# Execution Plan - Agent MCP server

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000032-agent-mcp
**Version:** 0.18.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-board-client.md](requirements/req-001-board-client.md) | Settings and the board client |
| [req-002-note-tools.md](requirements/req-002-note-tools.md) | The four MCP tools |
| [req-003-stdio-server.md](requirements/req-003-stdio-server.md) | The stdio entry point |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Tool call over the route it calls | Under 100 ms | Vitest timing against a real server, REQ-002 |

## API Summary

`agent-mcp` adds no HTTP routes. It calls these routes in `src/sync-server/docs/openapi.yaml`.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/boards/{id}/notes | `list_notes` | 0000031 |
| POST | /api/v1/boards/{id}/notes | `add_note` | 0000031 |
| PATCH | /api/v1/boards/{id}/notes/{noteId} | `update_note` | 0000031 |
| DELETE | /api/v1/boards/{id}/notes/{noteId} | `delete_note` | 0000031 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    C[MCP client] -->|stdio| M[agent-mcp tools]
    M --> B[board client]
    B -->|bearer agent token| R[sync-server note routes]
    R --> D[board document]
    D --> P[people on the board]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | none. No existing component changes | - |
| New test file | `src/agent-mcp/test/test-req-001-board-client.test.ts` to `test-req-003-stdio-server.test.ts`. The root `pnpm -r run test` picks up the new package | U1 to U3 |
| Workflow job or step edit | none. CI runs `pnpm -r` scripts | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/docs/openapi.yaml | bb45ee6 | U1 |
| src/sync-server/test/agent-harness.ts | bb45ee6 | U2, U3 |
| docs/ | bb45ee6 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 board client | none | src/agent-mcp/package.json, pnpm-lock.yaml, src/agent-mcp/src/config.ts, src/agent-mcp/src/board-client.ts, src/agent-mcp/test/test-req-001-board-client.test.ts | 1 | The tools use it | none |
| U2 note tools | U1 board client | src/agent-mcp/src/tools.ts, src/agent-mcp/test/test-req-002-note-tools.test.ts | 2 | It wraps the client | none |
| U3 stdio server | U2 note tools | src/agent-mcp/src/main.ts, src/agent-mcp/test/test-req-003-stdio-server.test.ts | 3 | It starts the tools | none |
| U4 living docs | U3 stdio server | src/agent-mcp/component.yml, src/agent-mcp/docs/, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The SDK refuses input that fails a zod shape before the handler runs | REQ-002 AC-3 fails, because bad input reaches the API |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
