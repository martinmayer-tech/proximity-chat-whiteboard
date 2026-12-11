---
title: "Verification Report - 0000007-proximity-range"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000007-proximity-range

## What ran

- `sync-server` on the host, port 1240, with `AUTH_DISABLED=true` and the origin `http://localhost:5174` allowed. This feature leaves sign-in alone.
- The Vite dev server on `localhost:5174`, pointed at that `sync-server`.
- A Playwright script in the scratchpad gave each person a separate headless Chromium. Each used the voice-like test file as its microphone, with the product's own audio settings.
- Each page zoomed out to 0.29, so one view spanned about 4300 world units. Distances below run from person A's point.
- One page ran with `AudioContext` removed, to check the fallback.
- The script ran twice. The first run moved A by mistake before its last two checks. The second run held A in place, and the last rows below come from it.
- The agent stopped `sync-server` and Vite afterwards.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 position kept | Browser run | verified | After a pointer leave, A kept all three links at the same distances. Peers could only measure them from A's published voice position |
| REQ-001 | AC-2 bad position refused | Unit run | not-verifiable | A browser always writes a valid position. The unit test covers each malformed case |
| REQ-001 | AC-3 no position | Browser run | verified | Pages with a cursor kept their links. Their voice state carries no position |
| REQ-002 | AC-1 peer position | Browser run | verified | Each link reported the distance between the two cursors, such as 200 and 400 units |
| REQ-002 | AC-2 range gain | Browser test hook | verified | A peer at 1750 units read gain 0.5. A peer at 1650 read 0.7. Peers within 1500 read 1 |
| REQ-002 | AC-3 link decision | Browser run | verified | Links opened at 200, 400, and 1750 units. A peer 2600 units away got no link. A link closed when its peer passed 2400 units |
| REQ-003 | AC-1 distant peer silent | Four browsers | verified | Groups A and B at 0 and 200, and C and D at 2800 and 3000. Each person held one link, to their own partner. A heard B at -23.3 dB |
| REQ-003 | AC-2 walk into range | Four browsers | verified | C walked to 400. A, B, and C linked to each other, and C dropped D, now 2600 units away. D held no link |
| REQ-003 | AC-3 walk out of range | Four browsers | verified | D at 1750 linked to A with gain 0.5. D moved to 2700, and A dropped the link 116 ms later |
| NFR-001 | Link carries audio within 3 s | Playwright test | verified | The e2e test saw audio on both ends within 3 s |
| NFR-002 | Link closes within 1 s | Browser run | verified | 116 ms |
| NFR-003 | Silence beyond 2000 units | Playwright test | verified | The e2e test measured at least 40 dB less at 2200 units than at 300 |

## Other observations

- A page with no `AudioContext` linked to four peers. Each audio element played unmuted, with volume equal to the range gain: 1, 1, 1, and 0.7.
- A screenshot of A's view is in the scratchpad as `verify7-a.png`.
