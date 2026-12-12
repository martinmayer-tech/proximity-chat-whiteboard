# Component registry

| Component | Type | Status | Purpose doc |
|-----------|------|--------|-------------|
| `board-model` | component-pack | active, defines the board, presence, and voice signal schemas | [purpose](../src/board-model/docs/purpose.md) |
| `sync-server` | microservice | active, owns the PostgreSQL board tables, checks access tokens, stamps presence, and relays voice signals | [purpose](../src/sync-server/docs/purpose.md) |
| `canvas-web` | microfrontend | active, owns the IndexedDB offline copy, signs people in, draws remote cursors, redraws only touched notes, and runs positional voice within a hearing radius | [purpose](../src/canvas-web/docs/purpose.md) |

Each component passes the root lint check, `pnpm run lint` (ADR-0013).
