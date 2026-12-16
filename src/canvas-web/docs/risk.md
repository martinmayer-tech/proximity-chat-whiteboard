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
| P5-R-003 | Voice peers learn each other's network addresses | high | low | ADR-0009 accepts it for a local stack. A TURN relay stays out of scope | accepted |
| P5-R-004 | Two offers cross and stall the connection | low | medium | The lower client id always offers | open |
| P5-R-005 | The browser blocks remote audio playback | medium | medium | Audio elements start after the join click | open |
| P5-R-006 | A large mesh overloads browsers | medium | medium | The hearing radius closes distant links. The cap of 8 bounds a crowd (ADR-0015) | mitigated |
| P6-R-001 | Chromium plays no remote stream through Web Audio without a media element | high | high | Each audio element stays attached and muted | open |
| P6-R-002 | The AudioContext starts suspended and plays nothing | medium | medium | The join click makes and resumes it | open |
| P6-R-003 | Fast cursor updates make clicks or zipper noise | medium | low | `setTargetAtTime` with a 50 ms time constant | open |
| P6-R-004 | A full e2e run passes the WebGL context limit again | medium | medium | `e2e/boards.ts` closes each test's contexts | open |
| P6-R-005 | A crafted cursor gives a panner a non-finite value | low | medium | `readPresence` in board-model bounds each coordinate | open |
| P6-R-006 | Headless Chromium lacks HRTF data, so the direction test fails | low | medium | The test can fall back to equal-power panning | open |
| P7-R-001 | The two ends disagree on range, so an offer goes unanswered | low | low | Both ends measure between the same published positions. The answerer accepts up to 2400 units | open |
| P7-R-002 | A link flaps as a cursor jitters at the radius | medium | medium | Open at 2000 and close at 2400 units | open |
| P7-R-003 | A pointer leave drops every link | medium | medium | `voice.position` holds the last cursor while the pointer is away | open |
| P7-R-005 | A crowd in one place still opens a full mesh | medium | medium | Each browser links to at most 8 peers in a capped pairing (ADR-0015, ADR-0067). S-501 closes | mitigated |
| P24-R-001 | A link flaps when two peers swap rank at the edge of a nearest set | medium | low | Ties fall to the client id. The range gap still applies | open |
| P26-R-001 | A missing source in the policy blocks part of the page | medium | high | The e2e tests of the built page fail on any violation | open |
| P26-R-002 | A new test hook lands outside the dev guard | low | medium | The bundle test checks both hook names | open |
| P28-R-001 | A refusal banner stays after its cause goes away | medium | low | The text asks for a reload, which retries | open |
| P28-R-002 | A slow but healthy board start passes 10 seconds | low | low | A late start hides the message and shows the board | open |
| P29-R-001 | A chunk group moves a module PixiJS needs before its renderers load | low | high | The split page test draws and syncs a note | open |
| P29-R-002 | A Vite upgrade renames the `codeSplitting` option | medium | low | The chunk group test fails without the named chunks | open |
| P7-R-006 | Awareness reaches one end late, so an offer goes unanswered | medium | low | The next move retries. NFR-001 allows 3 s | open |

Assumption A-001 also applies. Headless Chromium renders WebGL through SwiftShader. If it does not, the end-to-end tests need the PixiJS canvas fallback.

The 0000005 assumptions also apply. Headless Chromium with a fake microphone completes a local WebRTC call. Host ICE candidates connect two browsers on one machine and on a GitHub runner.

The 0000006 assumption also applies. Headless Chromium runs HRTF panning on a fake microphone stream.

The 0000007 assumption A-001 also applies. Awareness delivers each position to both ends within 500 ms.
