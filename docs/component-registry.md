# Component registry

| Component | Type | Status | Purpose doc |
|-----------|------|--------|-------------|
| `board-model` | component-pack | active, defines the board, presence, and voice signal schemas, and adds, edits, and deletes notes | [purpose](../src/board-model/docs/purpose.md) |
| `sync-server` | microservice | active, owns the PostgreSQL board tables, caps board size, checks access tokens, stamps presence, and relays voice signals | [purpose](../src/sync-server/docs/purpose.md) |
| `canvas-web` | microfrontend | active, owns the offline copy, signs people in, draws cursors, deletes notes, runs capped positional voice in range, and sends a Content-Security-Policy | [purpose](../src/canvas-web/docs/purpose.md) |

Each component passes the root lint check, `pnpm run lint` (ADR-0013).
