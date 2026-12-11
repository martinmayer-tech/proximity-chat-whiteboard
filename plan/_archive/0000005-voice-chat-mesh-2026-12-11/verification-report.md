---
title: "Verification Report - 0000005-voice-chat-mesh"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000005-voice-chat-mesh

## What ran

- `sync-server` on the host, port 1240, with `AUTH_DISABLED=true` and the origin `http://localhost:5174` allowed. This feature leaves sign-in unchanged, so the run used anonymous people.
- The Vite dev server on `localhost:5174`, pointed at that `sync-server`.
- Headless Chromium through a Playwright script in the scratchpad, with fake microphones. Three people joined one board, and a fourth page refused the microphone.
- Two Node.js Hocuspocus clients that sent bad, spoofed, and bursts of signals and awareness updates.
- The agent stopped `sync-server` and Vite afterwards.

The first start left out the allowed origin. The server refused the pages, and the agent restarted it with the origin set.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 voice field | Browsers and the raw clients | verified | A page that joined voice showed as `on` to others. The blocked page showed as `off`, so its presence kept `voice: null`. The unit run covers the refused string value |
| REQ-001 | AC-2 signal shape | Raw client, then the server log | verified | A signal of bad JSON never reached the peer. The log held a `signal-dropped` line with reason `malformed`. Real offers, answers, and candidates set up every browser call |
| REQ-001 | AC-3 signal size | Unit run | not-verifiable | A browser never sends a 16 KB signal. The unit test feeds 16385 bytes to `parseSignal` |
| REQ-002 | AC-1 routed signal | Raw clients and three browsers | verified | A signal with a spoofed `from` of 42 arrived with the sender's real client id. Each browser call reached only its target |
| REQ-002 | AC-2 dropped signals | Raw clients, then the server log | verified | A signal to a peer out of voice and a signal to an unknown id never arrived. The log held one line each for `not-in-voice` and `no-target` |
| REQ-002 | AC-3 rate caps | Raw clients, then the server log | verified | Of 100 signals sent at once, 60 reached the target. Of 100 awareness updates, the peer saw 3. The log held `rate-limited` lines for `signal` and `awareness` |
| REQ-003 | AC-1 two-way audio | Three browsers | verified | All six peer connections reached `connected` with audio bytes in both directions 799 ms after the third join |
| REQ-003 | AC-2 mute and leave | Three browsers and a screenshot | verified | After A muted, B's label for A read "Anonymous (muted)". B's audio energy from A stayed at 0 over 1.5 s, while energy from C rose by 0.36. After unmute, energy from A rose by 0.46. After A left, B and C each held one peer within 69 ms |
| REQ-003 | AC-3 blocked microphone | Browser with a refused `getUserMedia` | verified | The page showed "Microphone blocked". Other people saw its cursor with voice `off` |
| NFR-001 | Audio within 3 seconds | Three browsers | verified | 799 ms for a mesh of three |
| NFR-002 | Relay under 100 ms | Integration timing | not-verifiable | A browser run can't time the relay alone. The integration test measures it against a live server |
| NFR-003 | 30 updates and 60 signals per second | Raw clients | verified | Same evidence as REQ-002 AC-3 |

## Other observations

- In the first start, the server refused each page for its origin. The page still hid its connection banner, because the refusal comes after the socket opens. This predates the feature, and backlog entry 0000019 records it.
- Each browser in voice sent an offer to a raw client once that client joined voice. The mesh treats any voice peer alike.
