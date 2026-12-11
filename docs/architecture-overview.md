# Architecture overview

> This doc describes the system as it is. Its manifest in `docs/manifest/` fixes its scope.

## System summary

The system is an infinite whiteboard in the browser. People on one board name share one live Yjs document. They pan, zoom, and edit notes together. PostgreSQL stores each board, and each browser keeps an offline copy.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| `board-model` | component-pack | Defines the `notes` Yjs root and the typed functions that write it | active |
| `sync-server` | microservice | Hosts each board document over a Hocuspocus WebSocket and stores it in PostgreSQL | active |
| `canvas-web` | microfrontend | Renders the board with PixiJS, edits notes, and keeps an offline copy | active |

## Communication patterns

```mermaid
flowchart LR
    W[canvas-web] -->|Hocuspocus WebSocket, port 1234, checked Origin| S[sync-server]
    W -->|imports| M[board-model]
    S -->|imports| M
    S -->|pg, private network| P[(PostgreSQL 16)]
    W -->|y-indexeddb| I[(IndexedDB)]
```

## Data ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| Board Yjs documents, in memory while open | `sync-server` | `canvas-web` holds a replica and writes through `board-model` |
| PostgreSQL tables `board_documents` and `schema_migrations` | `sync-server` | none |
| IndexedDB offline copy per board name | `canvas-web` | none, browser-local |

## External dependencies

- PostgreSQL 16. Compose runs it as service `postgres` with volume `pgdata`, `trust` auth, and no host port (ADR-0005).
- Docker Compose publishes `sync-server` on port 1234 and `canvas-web` on port 5173, both bound to 127.0.0.1.
