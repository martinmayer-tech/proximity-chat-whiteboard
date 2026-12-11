# Dependency graph

```mermaid
flowchart TD
    W[canvas-web] --> M[board-model]
    S[sync-server] --> M
    W -.->|WebSocket at run time| S
    S -.->|pg at run time| P[(PostgreSQL 16)]
```

- `board-model` depends on no other component.
- `sync-server` imports `board-model` and connects to PostgreSQL 16 at run time.
- `canvas-web` imports `board-model` and connects to `sync-server` at run time.
