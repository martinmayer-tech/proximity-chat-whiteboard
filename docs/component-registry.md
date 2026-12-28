# Component registry

| Component | Type | Status | Purpose doc |
|-----------|------|--------|-------------|
| `board-model` | component-pack | active, defines the board, presence, and voice signal schemas, and reads only listed colours. It edits notes, and merges, repairs, and bounds editor and peer values | [purpose](../src/board-model/docs/purpose.md) |
| `proximity-model` | component-pack | active, holds the distance rules of voice for any app's own distances | [purpose](../src/proximity-model/docs/purpose.md) |
| `sync-server` | microservice | active, owns board, member, and token tables, admits only members, retries failed stores, unloads idle boards, and caps board weight cheaply. It checks input and names auth outages. It caps each agent token and owner, ends revoked access everywhere, stamps presence, relays voice, and holds 100 people on a board for 10 minutes. It mints short-lived TURN credentials. It resets long board history, keeps 9 old states, and renews or closes sockets at token expiry | [purpose](../src/sync-server/docs/purpose.md) |
| `agent-mcp` | microservice | active, gives MCP clients four note tools over stdio that call the agent API. It checks its base URL, bounds each answer, and tests its startup | [purpose](../src/agent-mcp/docs/purpose.md) |
| `canvas-web` | microfrontend | active, owns the offline copy per account, signs people in, and manages members and agent tokens. It draws cursors over overlays, zooms on any wheel, clips and sharpens note text, and edits notes across board switches. It explains failures and runs capped, self-healing, bounded voice that skips own tabs. Voice can use only a relay, with credentials it fetches on join. It sends a CSP that allows sign-in renewal, and runs unprivileged. Its tests check sign-in against Keycloak and the CI safeguards. Voice and sign-in run in three engines, and 8 real pages hold one voice group. Its stats name the relay protocol, TLS relays work, and it renews relay credentials. It reconnects at token expiry, and registration keeps the invite | [purpose](../src/canvas-web/docs/purpose.md) |

Each of the five components passes the root lint check, `pnpm run lint` (ADR-0013).
