# Dependency graph

```mermaid
flowchart TD
    W[canvas-web] --> M[board-model]
    S[sync-server] --> M
    W -.->|WebSocket at run time| S
```

- `board-model` depends on no other component.
- `sync-server` imports `board-model`.
- `canvas-web` imports `board-model` and connects to `sync-server` at run time.
