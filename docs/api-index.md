# API index

> Public interfaces per component.

## Endpoints

| Method | Path | Component | Description | Auth |
|--------|------|-----------|-------------|------|
| GET | `/healthz` | `sync-server` | Returns `ok`. Other `/api` paths get 404 (ADR-0054) | none |
| WebSocket | `ws://{host}:1234` | `sync-server` | Syncs `board:{id}`. Refuses unlisted origins. Stamps presence per client owner (ADR-0031, ADR-0051). Relays paced voice signals (ADR-0009, ADR-0032, ADR-0085). Caps growth at 4 MiB (ADR-0030, ADR-0039). Reset closes 4409 (ADR-0078). Expiry closes 4401 (ADR-0083). Caps syncs (ADR-0090). Refusals keep codes (ADR-0081). Admits agent tokens (ADR-0022, ADR-0035, ADR-0041) | Keycloak access token, or an agent token |
| OPTIONS, POST, GET, DELETE | `/api/v1/agent-tokens[/{id}]` | `sync-server` | Issue, list, or revoke agent tokens (ADR-0022, ADR-0052, ADR-0061, ADR-0063). Spec: `openapi.yaml` | Keycloak bearer token |
| OPTIONS, GET | `/api/v1/turn-credentials` | `sync-server` | Mints short-lived peer-limited relay credentials (ADR-0069, ADR-0089) | Keycloak bearer token |
| GET, POST, PATCH, DELETE | `/api/v1/boards/{id}/notes[/{noteId}]` | `sync-server` | Agents edit notes in scope (ADR-0023, ADR-0033, ADR-0044) | Agent bearer token |
| WebSocket | `/api/v1/boards/{id}/events` | `sync-server` | Sends notes on open and change, 5 per token (ADR-0029, ADR-0053) | Agent bearer token |
| MCP over stdio | `list_notes`, `add_note`, `update_note`, `delete_note` | `agent-mcp` | Note tools with capped answers (ADR-0024, ADR-0034, ADR-0084) | Agent token |
| SQL | `board_documents` table | `sync-server` | Board state for `sync-server` only (ADR-0038) | private network only |
| SQL | `board_history_archive` table | `sync-server` | Old state per reset (ADR-0077) | private network only |

`canvas-web` has no endpoint. It redraws only touched notes (ADR-0014). It edits notes (ADR-0019, ADR-0026, ADR-0036, ADR-0043, ADR-0045, ADR-0055). It names refusals (ADR-0020). Resets recover (ADR-0078). Input behaves (ADR-0057 to ADR-0060). Offline copies are per account (ADR-0049). Cursors place voices (ADR-0010). It plays voices in range (ADR-0011), pairs 8 nearest peers (ADR-0015, ADR-0046, ADR-0067, ADR-0071). It skips own tabs (ADR-0056) and lists voices (ADR-0091), relays only (ADR-0065, ADR-0074, ADR-0079). nginx and a meta tag set the CSP (ADR-0017, ADR-0050, ADR-0086). Tests cover sign-in (ADR-0087).

## Versioning strategy

Routes start at `/api/v1`. A breaking change moves to `/api/v2`. The Hocuspocus protocol version follows the pinned `@hocuspocus/server` release.
