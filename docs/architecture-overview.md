# Architecture overview

> This doc describes the system as it is. Its manifest in `docs/manifest/` fixes its scope.

## System summary

The system is an infinite whiteboard in the browser. People on one board name share one live Yjs document. They pan, zoom, and edit notes together.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| `board-model` | component-pack | Defines the `notes` Yjs root and the typed functions that write it | active |
| `sync-server` | microservice | Hosts each board document over a Hocuspocus WebSocket | active |
| `canvas-web` | microfrontend | Renders the board with PixiJS and edits notes | active |

## Communication patterns

```mermaid
flowchart LR
    W[canvas-web] -->|Hocuspocus WebSocket, port 1234, checked Origin| S[sync-server]
    W -->|imports| M[board-model]
    S -->|imports| M
```

## Data ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| Board Yjs documents, in memory | `sync-server` | `canvas-web` holds a replica and writes through `board-model` |

## External dependencies

- None at run time. Docker Compose publishes `sync-server` on port 1234 and `canvas-web` on port 5173, both bound to 127.0.0.1.
