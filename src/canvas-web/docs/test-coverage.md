---
title: "Test coverage - canvas-web"
summary: "Unit and end-to-end test counts, the commands that produce them, and the sync latency."
---
# Test coverage

Counts from the run on 2026-12-11.

| Suite | Command | Result |
|---|---|---|
| Unit | `cd src/canvas-web && pnpm exec vitest run` | 13 passed in 2 files |
| End-to-end | `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome timeout 300 pnpm exec playwright test` in `src/canvas-web` | 6 passed |
| Sign-in | `KEYCLOAK_ADMIN_PASSWORD=... pnpm exec playwright test -c playwright.auth.config.ts` in `src/canvas-web`, with Keycloak on port 8080 | 2 passed |

The unit tests cover the board name (REQ-002) and the camera (REQ-003). The end-to-end tests cover REQ-004 AC-1 to AC-3 and NFR-001 of 0000001. They also cover REQ-002 AC-1 and AC-2 of 0000002, the offline copy. The sign-in suite covers REQ-002 AC-1 and AC-2 of 0000003.

The end-to-end run starts sync-server and Vite. Its logged sync p95 is 204 ms over 20 edits. The limit is 500 ms.
