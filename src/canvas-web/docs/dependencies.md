---
title: "Dependencies - canvas-web"
summary: "Runtime packages, the sync-server connection, and build and test tools."
---
# Dependencies

## Runtime packages

| Package | Version | Use |
|---|---|---|
| `pixi.js` | 8.23.0 | Renders the board on one canvas |
| `@hocuspocus/provider` | 4.10.0 | Syncs the board replica with sync-server |
| `yjs` | 13.6.33 | Holds the board replica document |
| `y-indexeddb` | 9.0.12 | Keeps the offline copy of each board |
| `react`, `react-dom` | 19.3.1 | Renders the page shell and the connection banner |
| `board-model` | workspace | Reads and writes notes, reads presence, and reads relayed voice signals |
| `proximity-model` | workspace | Gives the range, the volume, and the audio place of a voice (ADR-0101) |
| `oidc-client-ts` | 3.5.0 | Signs people in through Keycloak |

## Services

canvas-web connects to sync-server over WebSocket. The default URL is `ws://{hostname}:1234`. See `interface-contract.md` for the override.

canvas-web sends voice signals to sync-server as stateless messages on the same connection. Audio flows to each voice peer over WebRTC, with no media server. `VITE_ICE_SERVERS` can add optional STUN and TURN servers. sync-server can supply short-lived TURN servers on each join (ADR-0069).

The token panel calls the sync-server token routes over HTTP on the same host and port (ADR-0061).

Positional audio uses the browser's Web Audio API. It adds no package (ADR-0010). The hearing radius adds none either (ADR-0011).

canvas-web signs people in at the Keycloak realm `whiteboard`. Compose runs Keycloak 26.4 on 127.0.0.1:8080.

## Build and test tools

Vite 8.4.2 builds the app. Vitest 5.1.2 runs unit tests. Playwright 1.66.0 runs the end-to-end suite. TypeScript 5.9.3 checks types.
