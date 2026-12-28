---
title: "Risk - canvas-web"
summary: "Risk register rows that affect canvas-web, with their mitigations."
---
# Risk

canvas-web carries a medium risk level. The rows come from `plan/_archive/0000001-shared-canvas-skeleton-2026-12-11/risk-register.md`.

| ID | Risk | Likelihood | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| R-001 | PixiJS has no text field | high | medium | A DOM textarea sits over the note while it edits | open |
| R-002 | End-to-end sync tests flake on timing | medium | medium | Playwright polling, with no fixed sleeps | open |
| R-003 | Any client can open any valid board name | high | medium | 0000003 signs people in, and sync-server checks the token | mitigated |
| R-005 | A client writes malformed notes into the shared map | medium | low | `listNotes` validates each note and skips malformed ones | open |
| P3-R-006 | The sign-in redirect loses the board name | medium | medium | The OIDC state keeps the hash, and the callback restores it | mitigated |
| P4-R-003 | A name renders as HTML in a peer's page | low | high | Labels use text content only | open |
| P4-R-004 | Cursor labels block clicks on notes | medium | low | Cursors ignore pointer events | open |
| P4-R-005 | A stale cursor stays after a peer leaves | low | medium | Hocuspocus removes a state on disconnect, and the page removes its cursor | open |
| P6-R-004 | A full e2e run passes the WebGL context limit again | medium | medium | `e2e/boards.ts` closes each test's contexts | open |
| P26-R-001 | A missing source in the policy blocks part of the page | medium | high | The e2e tests of the built page fail on any violation | open |
| P26-R-002 | A new test hook lands outside the dev guard | low | medium | The bundle test checks both hook names | open |
| P28-R-001 | A refusal banner stays after its cause goes away | medium | low | The text asks for a reload, which retries | open |
| P28-R-002 | A slow but healthy board start passes 10 seconds | low | low | A late start hides the message and shows the board | open |
| P29-R-001 | A chunk group moves a module PixiJS needs before its renderers load | low | high | The split page test draws and syncs a note | open |
| P29-R-002 | A Vite upgrade renames the `codeSplitting` option | medium | low | The chunk group test fails without the named chunks | open |
| P90-R-001 | The voice service is down when a board opens | medium | medium | The page tries again with growing waits, and **Join voice** tries at once | open |
| P90-R-002 | The policy names another address than the service gives, so the browser blocks the audio | medium | high | The image build needs both addresses. `docker-compose.yml` says that they must match | open |
| P90-R-003 | LiveKit grows, or loads with the page | low | medium | Tests hold its chunk under 650 000 bytes and out of the first load | open |
| P90-R-004 | A person opens more than 10 tabs, and the newest has no voice | low | low | The bar says so. The other tabs keep voice | accepted |

Assumption A-001 also applies. Headless Chromium renders WebGL through SwiftShader. If it does not, the end-to-end tests need the PixiJS canvas fallback.

ADR-0103 moved voice to the service. The rows about direct links left this list with the code.
