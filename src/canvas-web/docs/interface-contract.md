---
title: "Interface contract - canvas-web"
summary: "Inputs, outputs, cursors, voice, test identifiers, and the test hooks that canvas-web exposes."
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

The build writes the policy into `index.html` as a `<meta http-equiv="Content-Security-Policy">` tag (ADR-0017). `contentSecurityPolicy` in `csp.ts` builds it from `VITE_SYNC_URL`, `VITE_OIDC_AUTHORITY`, `VITE_PROXIMITY_URL`, and `VITE_LIVEKIT_URL`.

- `default-src`, `script-src`, and `style-src` allow `'self'` only. No source allows eval or inline script.
- `connect-src` allows `'self'`, the sync URL origin, and the authority origin. With no sync URL, it allows `ws://*:1234` and `wss://*:1234`. It adds the WebSocket origin of the voice service, and the WebSocket and HTTP origins of the media server (ADR-0103). Without those settings, it allows no voice host.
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
- LiveKit is one chunk of 613 084 bytes, which the page fetches only on a voice join. It has its own limit of 650 000 bytes (ADR-0103).
- `bundle-report.ts` exports `CHUNK_LIMIT_BYTES` (500 000), `LIVEKIT_LIMIT_BYTES`, `oversizeChunks(chunks)`, `firstLoad(html)`, `staticImports(script)`, and `rendererPreloads(html)`. The build tests use them.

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

`BoardVoice` in `src/board-voice.ts` runs voice for one open board through the `proximity-client` SDK (ADR-0103). The voice bar sits at the bottom left.

### Joining the space

- The page joins the space `board:{id}` after the first `authenticated` event of the board connection. The first opening of a board claims it, so an earlier ticket request would find no member.
- Each join sends the sign-in token and a one-time ticket from `POST /api/v1/boards/{id}/space-ticket`. The ticket request follows no redirect and fails after 8 seconds.
- `BoardPage` owns the connection, so a history reset or a renewed token keeps the call. A page that closes, or a person kept off the board, leaves the space.
- If a join fails, the page tries again after 5 seconds. Each wait doubles, up to 60 seconds, and half of it is random. **Join voice** tries at once.
- The page stops for good when the service or `sync-server` answers `removed`, `not-a-member`, `origin-not-allowed`, `unknown-app`, or `space-tickets-off`. An address or a space name that can't work stops it too.

### Voice controls

- **Join voice** joins voice in the space. The SDK then loads LiveKit and asks for the microphone. The button waits until the page is in the space, or until a first try failed.
- **Mute** and **Unmute** change whether others hear the person. **Leave voice** turns the microphone off.
- If the connection to the service drops, the bar shows "Reconnecting voice" to everyone, and lists nobody. The SDK brings voice and the list back.
- If the visit ends instead, voice stays off until the next click, so no microphone opens by itself. The reason stays in the bar until that click.

The bar shows fixed sentences and never a text from a server.

| Sentence | Cause |
|---|---|
| Voice needs sign-in | The build has no sign-in. No button shows |
| This server has no voice service | No `VITE_PROXIMITY_URL`, `space-tickets-off`, or a service without audio. No button shows |
| Microphone blocked | The person or the browser refused the microphone |
| No free microphone | No microphone, or another program holds it |
| The microphone went away | The microphone stopped during the call |
| Voice is full right now | The service reached a limit of voices |
| Voice has no audio right now | The media server did not answer |
| The server ended your voice | The media server removed the person, or the service ended the call with no other sentence |
| Too many people are on this board for voice | The space is full |
| You have too many boards open for voice. Close a tab. | The person reached the limit of connections |
| The voice service refused your sign-in | The service refused the token or the ticket twice |
| You no longer have voice on this board | The person is no longer a member. No button shows |
| The voice service does not know this page | The service's list lacks this origin or app. No button shows |
| The address of the voice service is wrong | The browser can't open the address. No button shows |
| Voice is out of reach right now | Any other failure |

### Position

`VoicePosition` in `src/voice-position.ts` picks where a person speaks and listens from (ADR-0010).

- It is the own cursor, else the last own cursor, else the world point under the centre of the view.
- Before the first cursor, the start of the view and each camera change move the person.
- The page sends its position right before a voice join, and then only while in voice. People out of voice share no position with the service.

The SDK places each voice and decides who hears whom. The distances of the board are in `deploy/proximity/apps.json`: full volume to 300 units, a fade from 1500 to 2000, and a close at 2400.

### Who is in voice

- The bar lists each other person in voice by name, also for people out of voice (ADR-0091). A muted person reads `(muted)`, and a person with no cursor reads `(off board)`.
- The list and the cursor labels hold one entry per user id. A person with several tabs reads as muted only if no tab in voice sends sound.
- Names come from the service and go through `visibleName` of `board-model`.
- A move of another person changes no view, so React renders nothing.

### Build settings

- `VITE_PROXIMITY_URL` sets the address of the voice service. Blank means no voice, and it has no default.
- `VITE_LIVEKIT_URL` sets the address of the media server for the page's policy. It must equal `LIVEKIT_PUBLIC_URL` of the service.
- The image build stops with only one of the two.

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
| `voice-join` | **Join voice** button, disabled while it joins or the space is not ready | The person is out of voice, and the page offers voice |
| `voice-mute` | **Mute** or **Unmute** button with `aria-pressed` | The person is in voice |
| `voice-leave` | **Leave voice** button | The person is in voice |
| `voice-error` | Alert with the sentence of a failure | Voice failed |
| `voice-note` | Sentence that says why the page has no voice | The build has no sign-in, or no voice service exists |
| `voice-status` | Text "Reconnecting voice" | The audio or the connection to the space is away for a moment |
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

canvas-web sets `window.__voice` when a page that offers voice mounts. It removes the hook on unmount. Out of the space, the lists are empty.

- `status()` returns `off`, `joining`, `on`, or `reconnecting`.
- `muted()` returns the mute flag.
- `peerId()` returns the id of this page in the space, or `undefined` out of it.
- `people()` returns everyone in the space, this person included.
- `hearing()` returns the peer ids whose voices play now.
- `levels()` returns `{ left, right, total }` in dB. The ears cover 2 to 8 kHz, where the head shadows sound.
- `targets()` returns the listener and the place and gain of each voice.
- `stats()` returns a promise of the received bytes and audio energy per peer.

## History reset recovery

- On close reason `board-reset`, the page keeps its notes if it had unsent changes, clears its offline copy, and opens a new sync (ADR-0078).
- After the first sync, it reapplies those notes with `reapplyNotes`. A banner with `data-testid="reset-banner"` states how many notes it reapplied.
