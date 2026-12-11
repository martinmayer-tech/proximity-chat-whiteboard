# Architecture overview

> This doc describes the system as it is. Its manifest in `docs/manifest/` fixes its scope.

## System summary

The system is an infinite whiteboard in the browser. People on one board name share one live Yjs document. They pan, zoom, and edit notes together. PostgreSQL stores each board, and each browser keeps an offline copy. People sign in through Keycloak, and `sync-server` checks each access token.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| `board-model` | component-pack | Defines the `notes` Yjs root and the typed functions that write it | active |
| `sync-server` | microservice | Hosts each board document over a Hocuspocus WebSocket, checks access tokens, and stores boards in PostgreSQL | active |
| `canvas-web` | microfrontend | Signs people in, renders the board with PixiJS, edits notes, and keeps an offline copy | active |

## Communication patterns

```mermaid
flowchart LR
    W[canvas-web] -->|Hocuspocus WebSocket, port 1234, checked Origin| S[sync-server]
    W -->|imports| M[board-model]
    S -->|imports| M
    S -->|pg, private network| P[(PostgreSQL 16)]
    W -->|y-indexeddb| I[(IndexedDB)]
    W -->|OIDC code flow with PKCE| K[Keycloak realm whiteboard]
    S -->|JWKS fetch| K
```

## Data ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| Board Yjs documents, in memory while open | `sync-server` | `canvas-web` holds a replica and writes through `board-model` |
| PostgreSQL tables `board_documents` and `schema_migrations` | `sync-server` | none |
| IndexedDB offline copy per board name | `canvas-web` | none, browser-local |
| User accounts in realm `whiteboard` | Keycloak, external | `canvas-web` signs in, `sync-server` reads token claims |

## External dependencies

- Keycloak 26.4. Compose runs it on 127.0.0.1:8080 with `deploy/keycloak/whiteboard-realm.json` (ADR-0007).
- PostgreSQL 16. Compose runs it as service `postgres` with volume `pgdata`, `trust` auth, and no host port (ADR-0005).
- Docker Compose publishes `sync-server` on port 1234 and `canvas-web` on port 5173, both bound to 127.0.0.1.
