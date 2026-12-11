---
title: "Verification Report - 0000006-positional-audio"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000006-positional-audio

## What ran

- `sync-server` on the host, port 1240, with `AUTH_DISABLED=true` and the origin `http://localhost:5174` allowed. This feature leaves sign-in alone.
- The Vite dev server on `localhost:5174`, pointed at that `sync-server`.
- A Playwright script in the scratchpad gave each person a separate headless Chromium. Each used the voice-like test file as its microphone.
- The pages kept the product's own microphone settings, with echo cancellation, noise suppression, and gain control on. Separate browsers don't share one capture, so echo cancellation kept each voice.
- One page ran with `AudioContext` removed, to check the fallback.
- The agent stopped `sync-server` and Vite afterwards.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 axis mapping | Browser test hook | verified | With A's cursor at (640, 360) and B's at (1240, 360), the listener read x 640, z 360 and B's panner x 1240, z 360 |
| REQ-001 | AC-2 distance gain | Ear levels in a browser | verified | B at 300 units gave a total of -24.8 dB, and at 1200 units -37.0 dB. The 12.2 dB drop matches a gain of 0.25 |
| REQ-001 | AC-3 listener fallback | Unit run | not-verifiable | A browser always has a view centre, and the run moved every pointer. The unit test covers the three cases |
| REQ-002 | AC-1 direction | Ear levels from 2 to 8 kHz | verified | B 600 units right: right ear -50.0 dB, left -62.9 dB. B 600 units left: left -51.6 dB, right -64.5 dB. Both gaps are 12.9 dB |
| REQ-002 | AC-2 distance and zoom | Ear levels and the test hook | verified | The 12.2 dB drop above holds. A zoom to 1.33 left the listener and panner targets unchanged |
| REQ-002 | AC-3 several voices | Three browsers and the test hook | verified | A held two panners, B at (140, 300) and C at (1140, 420). Both ears carried sound, left -51.6 dB and right -45.5 dB |
| REQ-003 | AC-1 contexts close | Playwright run | verified | The cleanup spec saw the browser back at its starting context count in the next test |
| REQ-003 | AC-2 full run passes | Clean-clone suite and repeat runs | verified | Three e2e runs passed in P2, and the clean clone passed 113 of 113. Before the fix, every local run failed at the 17th page |
| NFR-001 | Cursor to panner within 200 ms | Playwright test | verified | The e2e test measured the target update below 200 ms. The script saw each move land within its 800 ms wait |

## Other observations

- After A moved to the right of B, A heard B in the left ear: left -52.0 dB, right -65.1 dB. The listener follows the own cursor.
- A page with no `AudioContext` played three remote voices through unmuted audio elements. Its level probe read -150 dB, and all three peers received audio.
- After B left voice, A dropped B's panner and kept the other two.
- A listener with no own cursor moves to a new view centre only on the next awareness change. `src/canvas-web/docs/quirks.md` records it.
