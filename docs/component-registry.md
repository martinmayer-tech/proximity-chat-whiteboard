# Component registry

| Component | Type | Status | Purpose doc |
|-----------|------|--------|-------------|
| `board-model` | component-pack | active, defines the board, presence, and voice signal schemas, reads only listed colours, adds, edits, and deletes notes, and merges, repairs, and bounds editor text | [purpose](../src/board-model/docs/purpose.md) |
| `sync-server` | microservice | active, owns board and token tables, retries failed stores, and caps board weight cheaply. It checks tokens, names, and settings, answers the token panel, names auth outages, and answers edge requests. It serves a capped agent API that honours every revoke, stamps owned presence, relays voice, and holds 100 people on a board for 10 minutes. It mints short-lived TURN credentials | [purpose](../src/sync-server/docs/purpose.md) |
| `agent-mcp` | microservice | active, gives MCP clients four note tools over stdio that call the agent API, checks its base URL and each answer. Its text limit matches the server | [purpose](../src/agent-mcp/docs/purpose.md) |
| `canvas-web` | microfrontend | active, owns the offline copy per account, signs people in, and manages agent tokens. It draws cursors over overlays, zooms on any wheel, clips and sharpens note text, and edits notes across board switches. It explains failures and runs capped, self-healing voice that skips own tabs. Its voice can use a relay only, with credentials it fetches on join. It sends a CSP that allows sign-in renewal, and splits its bundle. Its delete button stays off small notes. Its timing and voice tests skip one slow read. Its sign-in suite tests tokens, offline copies, and voice against Keycloak. Voice and sign-in run in three engines, a crowd all get voice links, and 8 real pages hold one voice group. Its stats name the relay protocol, TLS relays work, and it renews relay credentials | [purpose](../src/canvas-web/docs/purpose.md) |

Each of the four components passes the root lint check, `pnpm run lint` (ADR-0013).
