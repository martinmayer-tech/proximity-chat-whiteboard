# API index

> This doc lists each public interface that a component exposes.

## Endpoints

| Method | Path | Component | Description | Auth |
|--------|------|-----------|-------------|------|
| GET | `/healthz` | `sync-server` | Returns `ok`, uncached. Other `/api` paths and upgrades get 404 (ADR-0054) | none |
| WebSocket | `ws://{host}:1234` | `sync-server` | Syncs `board:{id}`. Refuses unlisted origins. Stamps presence per client id owner (ADR-0031, ADR-0051). Relays paced voice signals to one peer (ADR-0009, ADR-0032). Caps growth at 4 MiB (ADR-0030, ADR-0039). Admits agent tokens (ADR-0022, ADR-0035, ADR-0041) | Keycloak access token, or an agent token |
| OPTIONS, POST, GET, DELETE | `/api/v1/agent-tokens[/{id}]` | `sync-server` | Issue, list, or revoke agent tokens (ADR-0022, ADR-0052, ADR-0061, ADR-0063). Spec: `openapi.yaml` | Keycloak bearer token |
| OPTIONS, GET | `/api/v1/turn-credentials` | `sync-server` | Mints short-lived TURN credentials (ADR-0069) | Keycloak bearer token |
| GET, POST, PATCH, DELETE | `/api/v1/boards/{id}/notes[/{noteId}]` | `sync-server` | Agents edit notes in scope (ADR-0023, ADR-0033, ADR-0044) | Agent bearer token |
| WebSocket | `/api/v1/boards/{id}/events` | `sync-server` | Sends notes on open and change, 5 per token (ADR-0029, ADR-0053) | Agent bearer token |
| MCP over stdio | `list_notes`, `add_note`, `update_note`, `delete_note` | `agent-mcp` | Note tools over the note routes (ADR-0024, ADR-0034) | Agent token |
| SQL | `board_documents` table | `sync-server` | Stored board state (ADR-0038). Only `sync-server` uses it | private network only |

`canvas-web` has no endpoint. It redraws only touched notes (ADR-0014). It edits through `beginTextEdit` and `deleteNote` (ADR-0019, ADR-0026, ADR-0036, ADR-0043, ADR-0045, ADR-0055). It names refusals (ADR-0020). Cursors and wheels behave (ADR-0057, ADR-0058). Note text stays sharp and inside (ADR-0059, ADR-0060). Each account has its own offline copy (ADR-0049). A peer's cursor places its voice (ADR-0010). It plays voices in hearing range (ADR-0011) and pairs at most 8 nearest peers (ADR-0015, ADR-0046, ADR-0067, ADR-0071). It skips own tabs (ADR-0056) and can use relays only (ADR-0065, ADR-0073). Its nginx sends `frame-ancestors 'none'`, and a meta tag carries the rest (ADR-0017, ADR-0050).

## Versioning strategy

HTTP routes start at `/api/v1`, and a breaking change moves to `/api/v2`. The Hocuspocus protocol version follows the pinned `@hocuspocus/server` release.
