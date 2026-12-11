---
title: "Verification Report - 0000004-live-named-cursors"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000004-live-named-cursors

## What ran

- Keycloak 26.4.7 from its release archive, the same instance as 0000003. The script created users with random passwords through the admin API.
- `sync-server` on the host, port 1240, with `OIDC_ISSUER` set to the local realm and the origin `http://localhost:5174` allowed.
- The Vite dev server on `localhost:5174` with the OIDC settings.
- Headless Chromium through a Playwright script in the scratchpad, with two signed-in people on one board.
- A Node.js Hocuspocus client that connected with a real access token and sent spoofed and bad states.
- The agent stopped `sync-server` and Vite afterwards. Keycloak keeps running for later rows.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 cursor checks | Unit run and the spoofing client | verified | A cursor with an HTML string for `x` never reached the peer. The unit run covers the other cases |
| REQ-001 | AC-2 stable colours | Two browsers | verified | Each person showed the same colour on every update. Marie got `#8a6d00` and Alan `#0077b6` |
| REQ-001 | AC-3 stamping | Spoofing client | verified | A state that claimed the name Alan Verify reached Alan's page as Marie Verify, Marie's own name from her token |
| REQ-002 | AC-1 stamped names | Two browsers and the spoofing client | verified | Each page showed the other person's name from Keycloak. The spoofed name never showed |
| REQ-002 | AC-2 bad states dropped | Spoofing client, then the server log | verified | The malformed cursor and the 3000-byte state never changed Alan's view. The log held one `presence-dropped` line each for `malformed` and `too-large`, at level 40. No log line held a name |
| REQ-002 | AC-3 relay time | Integration timing | not-verifiable | A browser run can't time a relay alone. The integration test measures it against a live server |
| REQ-003 | AC-1 named remote cursor | Browser view and screenshot | verified | Alan saw an arrow labelled Marie Verify at world point (420, 310). After a zoom to 1.1, the label sat at screen point (412, 306), which matches the camera. Screenshot checked |
| REQ-003 | AC-2 cursor leaves | Browser events | verified | After a pointer leave on Marie's canvas, Alan's list emptied within 400 ms. A closed spoofing client lost its cursor within 400 ms |
| REQ-003 | AC-3 send rate | WebSocket frame count | verified | 100 fast pointer moves over 1.86 seconds sent 33 frames, 17.8 per second |
