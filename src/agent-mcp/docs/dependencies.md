---
title: "agent-mcp dependencies"
summary: "The runtime and development dependencies of agent-mcp, and the routes it calls."
---
# Dependencies

## Runtime

- `@modelcontextprotocol/sdk` 1.32.2 for the MCP server and the stdio transport.
- `zod` 4.6.7 for the settings check and the tool input shapes.
- Node 22 runs the TypeScript source with `--experimental-strip-types`.

## Development

- `typescript` 5.9.3, `vitest` 5.1.2, and `@types/node` 22.
- `board-model`, so tests read the notes a person sees.
- The tests import `src/sync-server/test/agent-harness.ts` to run a real `sync-server`.

## Calls

- The four note routes in `src/sync-server/docs/openapi.yaml`, and no other endpoint.

## Consumers

- MCP clients start it as a child process. No component imports it.
