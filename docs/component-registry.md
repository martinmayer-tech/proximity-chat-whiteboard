# Component registry

| Component | Type | Status | Purpose doc |
|-----------|------|--------|-------------|
| `board-model` | component-pack | active, defines the board and presence schemas | [purpose](../src/board-model/docs/purpose.md) |
| `sync-server` | microservice | active, owns the PostgreSQL board tables, checks access tokens, and stamps cursor presence | [purpose](../src/sync-server/docs/purpose.md) |
| `canvas-web` | microfrontend | active, owns the IndexedDB offline copy, signs people in, and draws remote cursors | [purpose](../src/canvas-web/docs/purpose.md) |
