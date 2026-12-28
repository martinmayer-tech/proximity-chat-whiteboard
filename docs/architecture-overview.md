# Architecture overview

> This doc describes the system as it is. Its manifest in `docs/manifest/` fixes its scope.

## System summary

The system is an infinite whiteboard in the browser. Each board is one live Yjs document. PostgreSQL stores up to 4 MiB per board (ADR-0030, ADR-0039), and each browser keeps an offline copy. People sign in through Keycloak, and `sync-server` checks each access token. Only its owner and invited members open it (ADR-0093). Each person sees the others' named cursors. People can join a board voice mesh. Audio flows peer to peer over WebRTC, and `sync-server` relays call signals. Each voice fades with distance. A CSP holds (ADR-0017, ADR-0050, ADR-0086). Agents edit notes (ADR-0024). Any app can use the proximity service (ADR-0100).

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| `board-model` | component-pack | Defines the `notes` root, presence and signal schemas, and user colours (ADR-0051). Merges and repairs edits, and bounds peer values (ADR-0026, ADR-0033, ADR-0043, ADR-0084) | active |
| `proximity-model` | component-pack | Holds the distance rules of voice (ADR-0101) | active |
| `proximity-server` | microservice | Gives any app live spaces with positions, voice tokens, and messages (ADR-0100, ADR-0102) | active |
| `proximity-client` | component-pack | The browser SDK of the service (ADR-0102) | active |
| `sync-server` | microservice | Hosts and stores boards over a Hocuspocus WebSocket (ADR-0038). Checks tokens, outages, and settings (ADR-0035, ADR-0041, ADR-0052), serves agents (ADR-0022, ADR-0023, ADR-0096, ADR-0053, ADR-0054, ADR-0029, ADR-0042), stamps presence (ADR-0031), and relays voice. Closes expired sockets (ADR-0083) | active |
| `agent-mcp` | microservice | Gives MCP clients four stdio note tools over `sync-server` routes (ADR-0024, ADR-0034, ADR-0044, ADR-0084) | active |
| `canvas-web` | microfrontend | Signs people in. Renders with PixiJS, zooming on any wheel (ADR-0058). Edits notes (ADR-0036, ADR-0045, ADR-0055), draws cursors over overlays (ADR-0057), and keeps an offline copy per account (ADR-0049). Runs voice with each voice at its cursor, linking at most 8 voices in hearing range. Rebuilds failed links (ADR-0032, ADR-0046, ADR-0056, ADR-0085). Sharpens note text (ADR-0014, ADR-0059, ADR-0060). | active |

## Communication patterns

```mermaid
flowchart LR
    W[canvas-web] -->|Hocuspocus WebSocket, port 1234, checked Origin| S[sync-server]
    S -->|stamped awareness: user, cursor, and voice| W
    W <-->|voice signals as stateless messages| S
    W <-.->|WebRTC audio, peer to peer| W2[canvas-web peer]
    W -->|imports| M[board-model]
    W -->|imports| X[proximity-model]
    S -->|imports| M
    PC[proximity-client in any app] -->|WebSocket, port 1300| PS[proximity-server]
    PC <-->|WebRTC audio| L[LiveKit]
    PS -->|room API| L
    PS -->|JWKS fetch| K
    S -->|pg, private network| P[(PostgreSQL 16)]
    W -->|y-indexeddb| I[(IndexedDB)]
    W -->|OIDC code flow with PKCE| K[Keycloak realm whiteboard]
    S -->|JWKS fetch| K
    C[MCP client] -->|stdio| G[agent-mcp]
    G -->|HTTP under /api/v1, agent token| S
```

## Data ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| Yjs documents, in memory during use (ADR-0098), or until restart without PostgreSQL | `sync-server` | `canvas-web` holds a replica and writes through `board-model` |
| PostgreSQL tables `board_documents`, `board_history_archive` (ADR-0095), `agent_tokens`, `board_members`, `board_invites`, `schema_migrations` | `sync-server` | none |
| IndexedDB offline copy per account and board (ADR-0049) | `canvas-web` | none, browser-local |
| Awareness state of each board, in memory only (ADR-0008) | `sync-server` | `canvas-web` sends its own cursor and voice state, and draws and places the others |
| Live spaces, tickets, and recent messages, in memory only (ADR-0102) | `proximity-server` | `proximity-client` shows them |
| User accounts in realm `whiteboard` | Keycloak, external | `canvas-web` signs in, `sync-server` reads token claims |

## External dependencies

- Keycloak 26.4. Compose runs it on 127.0.0.1:8080 with volume `keycloakdata` (ADR-0007). Mailpit catches its mail (ADR-0094).
- LiveKit. Compose runs it on 127.0.0.1, ports 7880 to 7882 (ADR-0102).
- PostgreSQL 16. Compose runs it with volume `pgdata`, `trust` auth, and no host port (ADR-0005, ADR-0099).
- `VITE_ICE_SERVERS` adds optional STUN and TURN servers (ADR-0009). Compose coturn takes renewed credentials over TLS and limits peers (ADR-0073, ADR-0074, ADR-0089). CI soaks a board and scans for secrets (ADR-0075, ADR-0097).
- Compose publishes `sync-server` on port 1234 and `canvas-web` on 5173, both on 127.0.0.1.
