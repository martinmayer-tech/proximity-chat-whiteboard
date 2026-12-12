# API index

> This doc lists each public interface that a component exposes.

## Endpoints

| Method | Path | Component | Description | Auth |
|--------|------|-----------|-------------|------|
| GET | `/healthz` | `sync-server` | Returns `ok` while the server runs | none |
| WebSocket | `ws://{host}:1234` | `sync-server` | Hocuspocus sync for document names `board:{id}`. Refuses a browser `Origin` outside the allowed list. Carries cursor and voice presence as Yjs awareness, stamped with the connection user. Relays voice signals as stateless messages to one voice peer (ADR-0009). Refuses an update that grows a board past 4 MiB, with reason `board-too-large` (ADR-0016). Admits an agent token for its boards only (ADR-0022) | Keycloak access token, or an agent token |
| POST, GET, DELETE | `/api/v1/agent-tokens[/{id}]` | `sync-server` | Issue, list, and revoke agent tokens (ADR-0022). `openapi.yaml` holds the spec | Keycloak bearer token |
| SQL | `board_documents` table | `sync-server` | Stored board state. Only `sync-server` reads or writes it | private network only |

`canvas-web` exposes no network endpoint. Its board view reads notes through `listNotes` and redraws only the notes each update touches (ADR-0014). It deletes the selected note through `deleteNote` (ADR-0019). It reads each refusal reason from the provider and shows a fixed sentence for it (ADR-0020). Each peer's awareness cursor also sets where its voice plays in `canvas-web` (ADR-0010). A peer with no cursor in voice publishes `voice.position` in its awareness state instead. `canvas-web` links and plays only voices within the hearing radius (ADR-0011), and links to at most 8 mutual nearest peers (ADR-0015). Its nginx server sends `Content-Security-Policy: frame-ancestors 'none'`, and the page carries the rest of its policy in a meta tag (ADR-0017). Its build splits library chunks of at most 500 kB each (ADR-0021).

## Versioning strategy

HTTP routes start at `/api/v1`, and a breaking change moves to `/api/v2`. The Hocuspocus protocol version follows the pinned `@hocuspocus/server` release. The root lint check (ADR-0013) covers each interface's source.
