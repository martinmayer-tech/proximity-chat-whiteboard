---
title: "agent-mcp test coverage"
summary: "The test count and what the suite covers for agent-mcp."
---
# Test coverage

The suite has 12 tests in 4 files. Run it with `pnpm exec vitest run` from `src/agent-mcp`. All 12 tests pass.

- `test/test-req-001-board-client.test.ts` holds 3 unit tests against a stub server. They cover REQ-001 AC-1 to AC-3 of 0000032: settings, route calls, and error codes without the token.
- `test/test-req-002-note-tools.test.ts` holds 3 integration tests. They cover REQ-002 AC-1 to AC-3 and NFR-001: tools against a real `sync-server` with a person on the board, refusals, and input shapes.
- `test/test-req-003-stdio-server.test.ts` holds 3 integration tests. They cover REQ-003 AC-1 to AC-3: a real stdio client, a missing token, and a scan of every output byte for the token.
- `test/test-req-004-mcp-url-rules.test.ts` holds 3 unit tests. They cover REQ-004 AC-1 to AC-3 of 0000035: a query, a fragment, or credentials fail, and a path prefix works.

No end-to-end browser tests exist for this component.
