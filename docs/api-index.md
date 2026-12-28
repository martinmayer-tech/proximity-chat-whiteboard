# API index

> Public interfaces per component.

## Endpoints

| Method | Path | Component | Description | Auth |
|--------|------|-----------|-------------|------|
| GET | `/healthz` | `sync-server` | Returns `ok`. Other `/api` paths get 404 (ADR-0054) | none |
| WebSocket | `ws://{host}:1234` | `sync-server` | Syncs `board:{id}`. Stamps presence (ADR-0031, ADR-0051). Relays voice (ADR-0009, ADR-0032, ADR-0085). Caps growth at 4 MiB (ADR-0030, ADR-0039). Reset closes 4409 (ADR-0078). Expiry closes 4401 (ADR-0083). Caps syncs (ADR-0090). Unloads idle boards (ADR-0098). Refusals (ADR-0081). Admits members (ADR-0093) and agent tokens (ADR-0022, ADR-0035, ADR-0041) | Keycloak access token, or an agent token |
| OPTIONS, POST, GET, DELETE | `/api/v1/agent-tokens[/{id}]` | `sync-server` | Agent tokens (ADR-0022, ADR-0052, ADR-0061, ADR-0063, ADR-0099) | Keycloak bearer token |
| OPTIONS, GET | `/api/v1/turn-credentials` | `sync-server` | Mints relay credentials (ADR-0069, ADR-0089) | Keycloak bearer token |
| GET, POST, PATCH, DELETE | `/api/v1/boards/{id}/notes[/{noteId}]` | `sync-server` | Notes (ADR-0023, ADR-0033, ADR-0096) | Agent bearer token |
| WebSocket | `/api/v1/boards/{id}/events` | `sync-server` | Sends notes (ADR-0029, ADR-0053) | Agent bearer token |
| MCP over stdio | `list_notes`, `add_note`, `update_note`, `delete_note` | `agent-mcp` | Note tools (ADR-0024, ADR-0034, ADR-0084) | Agent token |
| OPTIONS, GET, POST, DELETE | `/api/v1/boards/{id}/members[/{userId}]`, `/invites` | `sync-server` | Board members and invites (ADR-0093, ADR-0099) | Keycloak bearer token |
| GET | `/api/v1/me` | `proximity-server` | Names the app (ADR-0102) | Keycloak token |
| WebSocket | `/api/v1/spaces/{space}/live` | `proximity-server` | Live space (ADR-0102) | Token and ticket |
| GET, POST, DELETE | `/api/v1/spaces/{space}/tickets`, `/people[/{userId}]`, `/messages` | `proximity-server` | For app backends (ADR-0102) | Backend token |
| POST | `/api/v1/livekit/webhook` | `proximity-server` | Events from LiveKit | LiveKit signature |
| SQL | `board_documents` table | `sync-server` | Boards (ADR-0038) | private network only |
| SQL | `board_history_archive`, `board_members`, `board_invites` | `sync-server` | ADR-0093, ADR-0095 | private network only |

`canvas-web` has no endpoint. It redraws notes (ADR-0014). Edits (ADR-0019, ADR-0026, ADR-0036, ADR-0043, ADR-0045, ADR-0055). Names refusals (ADR-0020). Resets (ADR-0078), input (ADR-0057 to ADR-0060). Offline copies per account (ADR-0049). Cursors place voices (ADR-0010). It plays voices in range (ADR-0011), pairs 8 nearest peers (ADR-0015, ADR-0046, ADR-0067, ADR-0071). It lists voices (ADR-0056, ADR-0091), and can use only a relay (ADR-0065, ADR-0074, ADR-0079). A CSP holds (ADR-0017, ADR-0050, ADR-0086).

## Versioning strategy

Routes start at `/api/v1`. A breaking change moves to `/api/v2`.
