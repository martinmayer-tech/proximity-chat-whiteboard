---
title: "Verification Report - 0000001-shared-canvas-skeleton"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000001-shared-canvas-skeleton

## What ran

- `sync-server` on the host: `PORT=1234 node --experimental-strip-types src/main.ts`.
- `canvas-web` from its production build: `vite preview` on 127.0.0.1:5173.
- Headless Chromium through a Playwright script in the scratchpad. Two pages opened one board, and a third opened another board.
- A Node.js Hocuspocus client for the refused name.
- The agent stopped each process by its process id afterwards.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 to AC-3 | Browser click-through | verified | A note created in the page reads back with its position and text. The unit suite covers the error cases |
| REQ-002 | AC-1 shared document | Browser, two pages | verified | The second page showed the note 10 ms after the first page committed it |
| REQ-002 | AC-2 separate boards | Browser, third page on another hash | verified | The other board listed 0 notes |
| REQ-002 | AC-3 refused name | Node.js client to `secrets` | verified | The client got reason `invalid-board-name` and stayed unsynced. The server logged `refused` at level 40 |
| REQ-002 | Health | `curl /healthz` | verified | Status 200, body `ok` |
| REQ-002 | Banner | Stop and restart `sync-server` | verified | "Disconnected, retrying" showed after 54 ms and cleared 718 ms after the restart |
| REQ-003 | AC-1 zoom around the pointer | Wheel at (200, 100) | verified | The world point under the pointer stayed at (150, 70). Zoom went to 1.1 |
| REQ-003 | AC-2 zoom limits | 40 zoom-in and 60 zoom-out events | verified | Zoom stopped at 8 and at 0.1 |
| REQ-003 | AC-3 pan | Drag empty canvas by (50, 30) | verified | The camera moved from (0, 0) to (-50, -30) |
| REQ-004 | AC-1 add and see | Double-click, type "hello", Enter | verified | The second page showed "hello" |
| REQ-004 | AC-2 move and see | Drag the note by 100 px | verified | The second page showed x 300 then 400 |
| REQ-004 | AC-3 first run | Open an empty board | verified | The hint read "Double-click to add a note" and hid after the first note |
| REQ-004 | NFR-001 latency | Playwright suite, 20 edits | verified | p95 191 ms in P2 and 214 ms in the docs run, under 500 ms |
| REQ-005 | AC-1 Compose stack | Not run | not-verifiable | The session has no Docker daemon (ADR-0004). `docker compose config` parses the file. The image steps ran on the host in a scratch copy. The `compose` CI job runs the stack |
| REQ-005 | AC-2 CI suites | Workflow review | not-verifiable | `app-ci` runs only on a pull request. P4 records the run |

Scope lock error path: an edit made while the server was down reached the second page 123 ms after reconnect. The page logged 0 errors.
