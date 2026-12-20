---
title: "agent-mcp test coverage"
summary: "The test count and what the suite covers for agent-mcp."
---
# Test coverage

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). It fails below the break threshold. The App CI `mutation` job runs it on each pull request.

| Measured on 2026-12-20 | Break threshold |
|------------------------|-----------------|
| 74.35% | 74% |

## Measured coverage

`pnpm run test` in this package measures V8 coverage of `src/` (ADR-0081). It fails below the floor. ADR-0087 raised the floors to the measured figures.

| Metric | Measured on 2026-12-20 | Floor |
|--------|------------------------|-------|
| Lines | 97.05% | 97% |
| Branches | 87.93% | 87% |
| Functions | 95.23% | 95% |
| Statements | 95.54% | 95% |

The suite has 17 tests in 7 files. Run it with `pnpm exec vitest run` from `src/agent-mcp`. All 17 tests pass.

- `test/test-req-001-board-client.test.ts` holds 3 unit tests against a stub server. They cover REQ-001 AC-1 to AC-3 of 0000032: settings, route calls, and error codes without the token.
- `test/test-req-002-note-tools.test.ts` holds 3 integration tests. They cover REQ-002 AC-1 to AC-3 and NFR-001: tools against a real `sync-server` with a person on the board, refusals, and input shapes.
- `test/test-req-003-stdio-server.test.ts` holds 3 integration tests. They cover REQ-003 AC-1 to AC-3: a real stdio client, a missing token, and a scan of every output byte for the token.
- `test/test-req-004-mcp-url-rules.test.ts` holds 3 unit tests. They cover REQ-004 AC-1 to AC-3 of 0000035: a query, a fragment, or credentials fail, and a path prefix works.
- `test/test-req-001-no-redirects.test.ts` holds 1 unit test. It covers REQ-001 AC-1 of 0000044: a 302 gives `http-302`, and its target gets no request.
- `test/test-req-002-body-errors.test.ts` holds 3 unit tests. They cover REQ-002 AC-1 to AC-3 of 0000044: a stalled body, and two bodies of the wrong shape.
- `test/test-req-003-reply-before-exit.test.ts` holds 1 integration test. It covers REQ-003 AC-1 of 0000044: the real process answers a slow call after stdin closes.
- `test/raw-server.ts` holds the local HTTP server these three files use.

No end-to-end browser tests exist for this component.
