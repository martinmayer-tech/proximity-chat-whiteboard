---
title: "Verification Report - 0000032-agent-mcp"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000032-agent-mcp

## What ran

- Vitest for `agent-mcp` in Node 22.
- The board client against a stub HTTP server.
- MCP clients over `InMemoryTransport` against a real `sync-server`, with a person on a real Hocuspocus provider.
- `main.ts` as a child process, once through `StdioClientTransport` and twice with raw JSON-RPC lines on stdin.
- Mutation runs without the `x` and `y` guard, and with the token in the start line.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 settings | Unit run | verified | `test-req-001-board-client.test.ts:62` passes |
| REQ-001 | AC-2 route calls | Stub HTTP run | verified | `test-req-001-board-client.test.ts:86` passes for all four routes |
| REQ-001 | AC-3 refusals | Stub HTTP run | verified | `test-req-001-board-client.test.ts:108` passes with `read-only`, `http-500`, and `unreachable` |
| REQ-002 | AC-1 tools reach people | MCP and HTTP run | verified | `test-req-002-note-tools.test.ts:45` passes. The person saw each change |
| REQ-002 | AC-2 refusals | MCP and HTTP run | verified | `test-req-002-note-tools.test.ts:90` passes with `read-only` and `out-of-scope` |
| REQ-002 | AC-3 bad input | MCP run | verified | `test-req-002-note-tools.test.ts:112` passes for five bad calls. It fails without the guard |
| REQ-003 | AC-1 stdio client | Child process run | verified | `test-req-003-stdio-server.test.ts:43` passes |
| REQ-003 | AC-2 bad settings | Child process run | verified | `test-req-003-stdio-server.test.ts:78` passes with exit code 1 |
| REQ-003 | AC-3 token hidden | Child process run | verified | `test-req-003-stdio-server.test.ts:85` passes. It fails when the start line holds the token |
| NFR-001 | Tool overhead under 100 ms | MCP and HTTP run | verified | Median 1.6 ms through the tool against 1.4 ms direct |
