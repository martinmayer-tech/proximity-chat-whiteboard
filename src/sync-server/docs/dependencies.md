---
title: "Dependencies: sync-server"
summary: "Lists the runtime packages, the workspace package, the test-only packages, and the consumer of this server."
---
# Dependencies

## Runtime

- `@hocuspocus/server` 4.10.0 runs the WebSocket server.
- `@hocuspocus/extension-database` 4.10.0 loads and stores each board.
- `pg` 8.23.1 connects to PostgreSQL 16, and listens for revokes (ADR-0099).
- `jose` 6.3.1 checks access tokens against the realm keys.
- `yjs` 13.6.33 holds the board document.
- `pino` 10.4.0 writes the JSON logs.
- `ws` 8.23.2 serves the agent event stream (ADR-0023).
- `zod` 4.6.7 validates the `PORT`, `HOST`, `ALLOWED_ORIGINS`, `DATABASE_URL`, and OIDC settings.
- `board-model` is a workspace package. The server imports `stampPresence`, `PRESENCE_MAX_BYTES`, and `parseSignal` from it. The agent routes import its note functions. The Dockerfile copies its source into the image.
- Node.js 22 runs the server, as set in the Dockerfile.
- Keycloak 26.4 issues the access tokens. The server fetches its keys over HTTP.
- PostgreSQL 16 stores the boards. Compose runs it as service `postgres`.
- The image builds on `node:22-alpine` from the ECR public mirror, pinned by digest, and runs as user `node`. Compose runs it read-only, with no capabilities and only `/tmp` writable (ADR-0086).

## Test only

- `@hocuspocus/provider` 4.10.0 acts as the client in the tests.
- `board-model` supplies `createNote` and `listNotes` to the tests.
- `ws` 8.23.2 also provides the WebSocket client in the tests.
- `vitest` 5.1.2 runs the tests.
- `@types/pg` 8.23.1 types the `pg` client.

## Consumers

- `canvas-web` connects through `@hocuspocus/provider` and sends `board:{id}` names.
- `canvas-web` writes notes through `board-model`. It does not call this server directly.
- `canvas-web` sends its cursor and voice state as awareness and reads the stamped states of its peers.
- `canvas-web` sends voice signals as stateless messages and reads the relayed signals.
- `agent-mcp` calls the four note routes with an agent token. Its tests start this server through `test/agent-harness.ts`.
