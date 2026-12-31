---
title: "North Star"
status: "achieved"
speed: "standard"
---
# North Star

> The human writes this file. A few loose lines are enough. The agent plans, builds, and merges features towards it without a human gate. The agent stops only for a real risk or a north-star conflict.

## Goal

Develop an infinite whiteboard with proximity chat. Other users can talk to me. I hear each voice from the direction and at the volume that match where their cursor is in relation to mine.

- If we work in the same area, we can easily identify each other and talk.
- If others work further away, our separate groups don't disturb each other.
- We can all move together to talk as one big group. Because the audio is positional, we can pick out several voices at once.

### Next goal (2026-12-12)

Make the whiteboard ready for a hosted deployment, polish it, keep it maintainable, and let agents work on boards.

- **Hosted deployment:** a crowd in one place can't overload a browser with voice links. Stored boards have a size cap. `canvas-web` sends a Content-Security-Policy. Production builds hold no test hooks.
- **Polish:** people can delete notes. A refused connection shows a banner. A board that can't start WebGL says why.
- **Upkeep:** the workspace runs ESLint in CI. The board view has unit tests. The `canvas-web` bundle splits into smaller chunks.
- **Agent access:** agents work on boards through the access layer in the Limits table. That means scoped tokens that can be revoked, an API under `/api/v1`, and `agent-mcp`.

### Third goal (2026-12-16)

Make voice dependable for real people on real networks and browsers. The human approved this goal on 2026-12-16.

- **Networks:** calls connect through a TURN relay when a direct path fails.
- **Browsers:** the voice and sign-in suites pass in Firefox and WebKit as well as Chromium.
- **Load:** a board with about 20 people keeps sync and the voice link cap within their limits.

### Fourth goal (2026-12-18)

Make the relay safe for a public host, and prove the board under longer and heavier load. The human approved this goal on 2026-12-18.

- **Relay security:** the page gets short-lived TURN credentials, not a static password.
- **Soak:** 50 to 100 clients edit one board for several minutes, with steady memory and stores.
- **Browser load:** 6 to 8 real Chromium pages hold voice at once within the link cap.

### Fifth goal (2026-12-19)

Harden the relay for long calls on a public host, and soak the board at the top of its range. The human approved this goal on 2026-12-19.

- **Relay TLS:** the relay also listens for TURN over TLS, and the page can reach it with `turns:` URLs.
- **Credential renewal:** a long call gets fresh TURN credentials before the old ones expire, with no dropped link.
- **Long soak:** 100 clients edit one board for longer than 3 minutes, with steady memory and stores.

### Sixth goal (2026-12-20)

Keep long sessions lean, and prove the relay certificate. The human approved this goal on 2026-12-20.

- **Board history:** the server compacts or bounds board history, so heap stops growing with edits on a long session.
- **Trusted relay certificate:** the TLS relay test trusts its certificate and checks it, with no `--ignore-certificate-errors`.

## Next goals

None.

## Limits

The whole project uses TypeScript in a pnpm workspace. This file fixes the stack, taken from a similar infinite whiteboard.

| Layer | Choice |
|-------|--------|
| Frontend | React 19 with Vite (`canvas-web`) |
| Canvas rendering | PixiJS 8 on WebGL (ADR-0002) |
| Shared document | Yjs 13 as the CRDT. `board-model` defines the canvas schema. |
| Sync server | Hocuspocus 4.10 on Node.js 22 (`sync-server`) |
| Offline copy | y-indexeddb in the browser |
| Storage | PostgreSQL 16 through `pg`, with the Hocuspocus database extension |
| Human sign-in | OpenID Connect through oidc-client-ts. Keycloak 26.4 runs in Docker Compose for tests. |
| Agent access | Scoped tokens that can be revoked, a REST and WebSocket API under `/api/v1`, and an MCP server (`agent-mcp`, MCP SDK with zod) |
| Server tokens | jose |
| Voice media | LiveKit, self-hosted |
| Tests | Vitest for unit and integration tests. Playwright for end-to-end, axe-core, and performance suites. |
| Run and CI | Docker Compose locally. GitHub Actions runs CI. |

### Seventh goal (2026-12-20)

Improve the code across every component. The human set this goal on 2026-12-20.

- **Engineering excellence:** remove defects, dead code, and weak typing that audits find.
- **Unit test coverage:** each component reports coverage in CI, and gaps the audits find get tests.
- **Security:** every component gets a security audit, and each finding gets a fix or a backlog entry.

### Eighth goal (2026-12-25)

Fix the findings of the security scan, and clear the backlog. The human approved this goal on 2026-12-25.

- **Security findings:** each finding of the 2026-12-25 scan gets a fix with a test.
- **Board access:** only members open a board, and the owner invites them.
- **Backlog:** each open backlog entry ships or closes with a recorded reason.

### Ninth goal (2026-12-26)

Scan every component again for quality, performance, and security. The human set this goal on 2026-12-26.

- **Serious findings:** each one gets a fix with a test.
- **Other findings:** each one gets a backlog entry.

### Tenth goal (2026-12-28)

Turn proximity chat into a service that other apps can use. The human approved this goal on 2026-12-28.

- **Service:** an app adds positional voice and text with the SDK and its own positions.
- **Sign-in:** apps share one Keycloak realm. Each app decides who enters its spaces.
- **Hosting:** the service runs on one small server beside another app, and shares its Keycloak and voice relay. About 20 people in one place can all hear each other.
- **First users:** the whiteboard runs on the service with no loss of voice features. The service covers what Event Storming's voice and chat do today, so that app can switch.

## Quality bar

Pack defaults.

## Notes

- **Presence:** the server keeps a presence list in memory (ADR-0023). It sends it over the Hocuspocus connection as stateless presence messages. Cursor or avatar positions for proximity would fit the Yjs awareness protocol, which already travels on that connection.
- **Chat:** this project has no chat yet. Proximity voice or video would also need something outside Yjs, such as WebRTC with a signalling path.
- **Data ownership:** each canvas is one Yjs document that `sync-server` owns. A new feature would add its own Yjs root or its own table, and record that in an ADR.

## Status

`status` in the front matter takes `active` or `achieved`. The agent sets `achieved` when the roadmap holds no planned feature. Set it back to `active`, and extend the goal, to restart the loop.

`speed` takes `standard` or `fast`. A missing or unknown value counts as `standard`.
