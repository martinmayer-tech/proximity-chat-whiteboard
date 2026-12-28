---
title: "Interface contract - canvas-web"
summary: "Inputs, outputs, cursors, voice, positional audio, the hearing radius, test identifiers, and the test hooks that canvas-web exposes."
---
# Interface contract

## Board name from the URL hash

`boardNameFromHash` in `src/board-name.ts` reads `location.hash`. It removes the leading `#` and lowercases the rest. If the result matches `^[a-z0-9-]{1,64}$`, the board name is `board:{id}`. Otherwise the board name is `board:lobby`.

- `#team-a` gives `board:team-a`.
- An empty hash gives `board:lobby`.

- `#team-a?invite={code}` names the same board and carries an invite code (ADR-0093).

A `hashchange` event remounts the board with the new name.

## Board members

- With sign-in on, an invite link joins the board before it opens. The code leaves the address once the server answers. If no answer comes, the code stays, so a reload tries again.
- The code sits in the address fragment, so no request line and no server log holds it.
- **Members** opens a panel with the member list. The owner also gets **Create invite link**, **Cancel open invites**, and a **Remove** button per member.
- The server sends each new code once, so the panel shows the link until the panel closes, a removal, or a cancel.
- A person who may not open the board sees the refused page in place of the board. It names the cause and offers **Start a new board**, which opens a random board id.
- The refused page draws no note from the offline copy. The copy stays in the browser until sign-out.

## Sync URL

`VITE_SYNC_URL` sets the sync-server WebSocket URL. Vite reads it at build time. When it is unset or blank, the URL defaults to `ws://{hostname}:1234`, where `hostname` is `location.hostname`. The Dockerfile takes it as a build argument (ADR-0035). An image build stops with `set VITE_SYNC_URL` when it is blank. Compose passes `ws://localhost:1234` unless the host sets it (ADR-0086).

The image serves the page from `nginx-unprivileged` as user 101. Compose runs it read-only, with no capabilities and only `/tmp` writable (ADR-0086).

## Sign-in

`VITE_OIDC_AUTHORITY` sets the realm URL, and `VITE_OIDC_CLIENT_ID` sets the client, default `canvas-web`. Vite reads both at build time. A blank value counts as unset. With no authority, the page skips sign-in.

- oidc-client-ts runs the code flow with PKCE. Its redirect and sign-out return URL is the page origin.
- The sign-in state keeps the board hash, so the person returns to the same board.
- A callback that fails takes its query out of the address and puts the board hash back. The hash comes from the sign-in that this tab stored. After `authentication_expired` or `invalid_grant`, the page starts sign-in again, once (ADR-0094).
- A tab that gets the answer to another tab's sign-in says so and offers **Sign in**. The tab of a mail link lands there. If the tab already has a session, it keeps that session and its board address.
- The session lives in session storage. oidc-client-ts renews the token in the background.
- If sync-server refuses the token with `unauthorised`, the page drops the session and offers sign-in. Other refusals keep the session and show the banner (ADR-0036). For `auth-unavailable`, the banner says the server can't check sign-ins right now (ADR-0041).

## Content-Security-Policy

The build writes the policy into `index.html` as a `<meta http-equiv="Content-Security-Policy">` tag (ADR-0017). `contentSecurityPolicy` in `csp.ts` builds it from `VITE_SYNC_URL` and `VITE_OIDC_AUTHORITY`.

- `default-src`, `script-src`, and `style-src` allow `'self'` only. No source allows eval or inline script.
- `connect-src` allows `'self'`, the sync URL origin, and the authority origin. With no sync URL, it allows `ws://*:1234` and `wss://*:1234`.
- `frame-src` allows `'self'` and the authority origin, so silent renewal can finish (ADR-0050). `form-action` allows the authority origin. With no authority, `frame-src` is `'none'`.
- `img-src` and `worker-src` allow `'self'` only. PixiJS draws the board with no image or worker from another source.
- `object-src` is `'none'`, and `base-uri` is `'self'`.
- nginx sends `Content-Security-Policy: frame-ancestors 'none'` on every response, because a meta tag can't carry that directive.

## Build output

`vite.config.ts` sets Rolldown `codeSplitting` groups (ADR-0021).

- `react` holds `react`, `react-dom`, and `scheduler`.
- `sync` holds `yjs`, `y-indexeddb`, `y-protocols`, `lib0`, and `@hocuspocus/*`.
- `auth` holds `oidc-client-ts`.
- PixiJS stays out of the groups, so its renderer chunks load on demand.
- `bundle-report.ts` exports `CHUNK_LIMIT_BYTES` (500 000), `oversizeChunks(chunks, limit)`, and `rendererPreloads(html)`. The build tests use them.

## Outputs

canvas-web opens a `HocuspocusProvider` for the board name. The provider syncs a Yjs document with sync-server and sends the access token.

## Cursors

- canvas-web sends its pointer in world units as the awareness field `cursor`, at most once per 50 ms (20 per second).
- It sends `null` on `pointerleave`. The last move before a pause always goes out.
- It draws each remote cursor as a DOM element `.remote-cursor` in the overlay. It never draws its own.
- The label shows the stamped name as text content only. The arrow and label take the stamped colour.
- Cursors ignore pointer events, so they never block a click on a note.
- A camera change or an awareness change redraws the cursors.
- Each `.remote-cursor` carries `data-voice` with `off`, `on`, or `muted`. A muted peer's label shows "(muted)" after the name.

## Voice

`VoiceMesh` in `src/voice.ts` runs voice for one board. The voice bar sits at the bottom left (ADR-0009).

- **Join voice** asks for the microphone with echo cancellation and noise suppression. It then sets the awareness field `voice` to `{ muted: false }`.
- canvas-web opens one `RTCPeerConnection` to each other peer whose presence holds a non-null `voice`, within the hearing radius.
- The peer with the lower awareness client id sends the offer.
- Signals go to sync-server as stateless messages `{ t: "signal", to, data }`. canvas-web reads relayed signals with `parseInboundSignal`.
- ICE candidates that arrive before the remote description wait in a queue of at most 64. The page drops the rest (ADR-0085).
- The page applies an answer only while its link waits in `have-local-offer`. It drops a stale or unasked answer.
- Each remote stream plays through an `audio` element with `data-voice-peer` set to the peer's client id.
- **Mute** turns off the local audio track and sets `voice` to `{ muted: true }`. **Unmute** reverses both.
- **Leave voice** closes every peer connection, stops the microphone, and sets `voice` to `null`.
- The voice bar lists each other person in voice by name, in or out of voice itself. A muted person reads `(muted)`, and a person with no cursor reads `(off board)` (ADR-0091).
- A refused microphone shows "Microphone blocked". The page stays out of voice and keeps **Join voice**.
- If a peer leaves voice or the board, canvas-web closes its connection to that peer.
- A leave during the microphone wait stops the new tracks when they arrive. Voice stays off.
- A link whose state turns `failed` closes, and the offerer builds a fresh one with a new offer (ADR-0032). A fresh offer on an answered link replaces that link. A link that a signal opens takes its position and range gain at once (ADR-0046). Each peer may cause 3 rebuilds in 60 s, through failures or fresh offers. A later rebuild waits, and one timer syncs again when the window passes (ADR-0085).
- A failed offer step closes its link, so a later sync rebuilds it. No voice step leaves an unhandled rejection.
- Outbound signals pass a token bucket in `src/signal-pacer.ts`. It sends up to 10 at once and refills 40 a second, so any 1000 ms window holds at most 50. A leave clears the queue, and a closed link drops its queued signals (ADR-0046).
- On a `pageshow` with `persisted`, a null local presence becomes `{ cursor: null, voice: null }`. A page in voice then rebuilds every link and publishes its voice state.

## Positional audio

Each remote voice plays from its peer's cursor, relative to the person's own cursor (ADR-0010). `proximity-model` holds the mapping (ADR-0101).

- `audioPosition` maps world x to audio x and world y to audio z. Audio y stays 0. A cursor higher on the board sounds ahead.
- `REF_DISTANCE` is 300 world units. `distanceGain(d)` returns `300 / max(d, 300)`. This matches the Web Audio `inverse` model with rolloff 1.
- `listenerPosition` picks the own cursor, else the last own cursor, else the world point under the view centre. The page sets the view centre from the camera.
- **Join voice** makes one `AudioContext` with a master gain. A channel splitter feeds one analyser per ear.
- Each remote stream feeds a `MediaStreamAudioSourceNode` into an HRTF `PannerNode`, then the master gain. The panner uses the `inverse` model, `refDistance` 300, and rolloff 1.
- The audio element stays attached but muted. Chromium plays a remote stream through Web Audio only while a media element holds it.
- A browser without `AudioContext` plays each element unmuted, with no positional audio.
- On each awareness change, the listener moves to its target and each panner to its peer's voice position. A peer with no voice position sits at the listener.
- Each move cancels and holds the current value, then glides with `setTargetAtTime` and a 50 ms time constant. An unchanged target schedules nothing.
- Positions stay in world units, so pan and zoom never change what a person hears.
- **Leave voice** closes the `AudioContext`.

## Hearing radius

canvas-web links and plays only voices within range (ADR-0011). `src/range.ts` holds the distances, and `proximity-model` holds the rules (ADR-0101).

- A voice position is the cursor. While the cursor is `null`, it is the `position` in the voice state. `voicePosition(cursor, voice)` returns it, or `null`.
- While its own cursor is `null`, the page publishes its listener position as `voice.position`. It removes the field when the cursor returns.
- `distanceBetween(a, b)` returns the distance in world units, or `null` when either position is unknown.
- `FADE_START` is 1500 and `HEARING_RADIUS` is 2000. `rangeGain(d)` returns 1 up to 1500, then falls linearly to 0 at 2000.
- `CLOSE_RADIUS` is 2400. `keepLink(d, linked)` opens a link within 2000 and keeps an open one within 2400. An unknown distance gives no link.
- Each end measures from its own voice position to the peer's. Both ends therefore reach the same decision.
- `MAX_VOICE_LINKS` is 8 (ADR-0015). Clients within 2400 units pair up, nearest pair first, while both ends have fewer than 8 links (ADR-0067). Ties fall to the lower client ids.
- `meshLinks(own, positions, linked, cap)` returns the peers to link. A peer needs `keepLink` to hold and a place in the capped pairing.
- The offerer opens a link only when `meshLinks` includes the peer. An answerer takes an offer only when `meshLinks` includes the offerer, counted as linked.
- Each voice runs from its source through the HRTF panner and a range `GainNode` to the master gain. The range gain glides to each new value, as the panner does.
- A browser without `AudioContext` sets each audio element's volume to the range gain.

At build time, `VITE_ICE_SERVERS` sets the ICE servers as a JSON list of `RTCIceServer` objects. ICE servers are the STUN and TURN servers that help peers find a network path. A missing or invalid value gives no ICE servers. Voice then tries only each browser's own addresses, called host candidates.

On each voice join, the page fetches `GET /api/v1/turn-credentials` from the sync origin with the sign-in token. Fetched servers replace `VITE_ICE_SERVERS` for that join. A refusal, a bad answer, or no answer within 5 seconds keeps `VITE_ICE_SERVERS` (ADR-0069). The page reads `expiresAt` and fetches again at 80 per cent of the remaining lifetime. It applies new servers to live links with `setConfiguration`. A failed renewal keeps the old servers and tries again after 30 seconds (ADR-0074).

`VITE_ICE_POLICY=relay` limits voice to TURN relay paths. Any other value keeps all paths. Voice stats report each chosen path's type as `pathType` (ADR-0065). On a relay path, `relayProtocol` reads `udp`, `tcp`, or `tls`, and null elsewhere (ADR-0073).

## Note editor

- Enter commits and closes the editor. Shift+Enter adds a line, and Escape closes without a commit.
- During an input method composition, the editor ignores Enter and Escape (ADR-0036).
- When the editor closes by a key, the canvas takes focus, so Delete and Backspace reach the selected note.
- If the selected note is under 48 pixels on a side on screen, the delete button sits outside its top-right corner (ADR-0045).

## Test identifiers

| `data-testid` | Element | Shown when |
|---|---|---|
| `board-canvas` | PixiJS canvas | The board mounts |
| `note-editor` | Textarea over a note | A note is in edit mode |
| `note-selection` | Outline around the selected note | A note is selected and not in edit mode |
| `note-delete` | **Delete note** button on the outline | A note is selected and not in edit mode |
| `empty-hint` | Text "Double-click to add a note" | The board has no notes and draws |
| `connection-banner` | Alert with `data-kind` `refused` and the refusal sentence, or `offline` and "Disconnected, retrying" | The server refused the board, or the provider is not connected |
| `board-error` | Alert that says the board can't start or its drawing surface stopped | The board start failed or took over 10 seconds, or the WebGL context is lost |
| `sign-in` | **Sign in** button | Sign-in is on and the person has no session |
| `started-elsewhere` | Text that points back to the first tab | This tab got the answer to another tab's sign-in |
| `user-name` | The signed-in person's name | The person has a session |
| `sign-out` | **Sign out** button | The person has a session |
| `account-bar` | Name, **Members**, **Agent tokens**, and **Sign out** | The person has a session and a board is open |
| `members-toggle` | **Members** button with `aria-expanded` | The account bar shows |
| `members-panel` | Member list, and the owner's invite buttons | The person opened **Members** |
| `invite-link` | The new invite link | The owner created an invite |
| `refused-page` | Alert with the refusal sentence | The server refused the person, or refused their invite |
| `new-board` | **Start a new board** button | The refused page shows |
| `remote-cursor` | Arrow and name label of another person | A peer has a cursor on the board |
| `voice-join` | **Join voice** button, disabled while it joins | The person is out of voice |
| `voice-mute` | **Mute** or **Unmute** button with `aria-pressed` | The person is in voice |
| `voice-leave` | **Leave voice** button | The person is in voice |
| `voice-error` | Text "Microphone blocked" | The browser refused the microphone |
| `voice-roster` | List of the other people in voice, with marks | Another person is in voice |

## Test hooks

The hooks exist on the Vite dev server only. A production build drops them (ADR-0018).

### `window.__board`

canvas-web sets `window.__board` after it creates the PixiJS view. It removes the hook on unmount.

- `listNotes()` returns the notes from board-model.
- `camera()` returns the camera as `{ x, y, zoom }`.
- `setNoteText(id, text)` writes the note text through board-model.
- `remoteCursors()` returns each drawn remote cursor as `{ name, colour, x, y, voice }`. `x` and `y` are in world units.

### `window.__voice`

canvas-web sets `window.__voice` when the board mounts. It removes the hook on unmount.

- `status()` returns `off`, `joining`, `on`, or `blocked`.
- `muted()` returns the mute flag.
- `peers()` returns a promise of one entry per peer connection. Each entry holds the client id, connection state, audio bytes sent and received, and received audio energy.
- `spatial()` returns the listener and each peer's panner target in audio units, as `{ listener: { x, y, z }, peers: [{ clientId, x, y, z, distance, gain }] }`. `distance` holds the world distance or `null`, and `gain` holds the range gain.
- `setLinkCap(cap)` sets the link cap for this page. A test sets the same cap on every page.
- `clientId()` returns this page's awareness client id.
- `levels()` returns `{ left, right, total }` in dB. `left` and `right` hold each ear's output level from 2 to 8 kHz, where the head shadows sound. `total` holds both ears across all frequencies. Without an audio graph, as out of voice, each reads -150.

## History reset recovery

- On close reason `board-reset`, the page keeps its notes if it had unsent changes, clears its offline copy, and opens a new sync (ADR-0078).
- After the first sync, it reapplies those notes with `reapplyNotes`. A banner with `data-testid="reset-banner"` states how many notes it reapplied.
