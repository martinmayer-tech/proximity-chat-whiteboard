# Component registry

| Component | Type | Status | Purpose doc |
|-----------|------|--------|-------------|
| `board-model` | component-pack | active, defines the board, presence, and voice signal schemas, stamps only object presence, adds, edits, and deletes notes, and merges, repairs, and bounds editor text | [purpose](../src/board-model/docs/purpose.md) |
| `sync-server` | microservice | active, owns board and token tables, retries failed stores, and caps board weight cheaply. It checks tokens and settings, names auth outages, serves a capped agent API that honours revokes, stamps owned presence, and relays voice signals | [purpose](../src/sync-server/docs/purpose.md) |
| `agent-mcp` | microservice | active, gives MCP clients four note tools over stdio that call the agent API, checks its base URL and each answer. Its text limit matches the server | [purpose](../src/agent-mcp/docs/purpose.md) |
| `canvas-web` | microfrontend | active, owns the offline copy, signs people in, draws cursors, edits notes, explains failures, runs capped, self-healing voice, sends a CSP, and splits its bundle. Its delete button stays off small notes, and its timing tests keep the best of five rounds, and its voice tests retry a slow read | [purpose](../src/canvas-web/docs/purpose.md) |

Each of the four components passes the root lint check, `pnpm run lint` (ADR-0013).
