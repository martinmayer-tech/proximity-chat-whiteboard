---
title: "Interface contract - canvas-web"
summary: "Inputs, outputs, cursors, test identifiers, and the test hook that canvas-web exposes."
---
# Interface contract

## Board name from the URL hash

`boardNameFromHash` in `src/board-name.ts` reads `location.hash`. It removes the leading `#` and lowercases the rest. If the result matches `^[a-z0-9-]{1,64}$`, the board name is `board:{id}`. Otherwise the board name is `board:lobby`.

- `#team-a` gives `board:team-a`.
- An empty hash gives `board:lobby`.

A `hashchange` event remounts the board with the new name.

## Sync URL

`VITE_SYNC_URL` sets the sync-server WebSocket URL. Vite reads it at build time. When it is unset, the URL defaults to `ws://{hostname}:1234`, where `hostname` is `location.hostname`.

## Sign-in

`VITE_OIDC_AUTHORITY` sets the realm URL, and `VITE_OIDC_CLIENT_ID` sets the client, default `canvas-web`. Vite reads both at build time. With no authority, the page skips sign-in.

- oidc-client-ts runs the code flow with PKCE. Its redirect and sign-out return URL is the page origin.
- The sign-in state keeps the board hash, so the person returns to the same board.
- The session lives in session storage. oidc-client-ts renews the token in the background.
- If sync-server refuses the token, the page drops the session and offers sign-in.

## Outputs

canvas-web opens a `HocuspocusProvider` for the board name. The provider syncs a Yjs document with sync-server and sends the access token.

## Cursors

- canvas-web sends its pointer in world units as the awareness field `cursor`, at most once per 50 ms (20 per second).
- It sends `null` on `pointerleave`. The last move before a pause always goes out.
- It draws each remote cursor as a DOM element `.remote-cursor` in the overlay. It never draws its own.
- The label shows the stamped name as text content only. The arrow and label take the stamped colour.
- Cursors ignore pointer events, so they never block a click on a note.
- A camera change or an awareness change redraws the cursors.

## Test identifiers

| `data-testid` | Element | Shown when |
|---|---|---|
| `board-canvas` | PixiJS canvas | The board mounts |
| `note-editor` | Textarea over a note | A note is in edit mode |
| `empty-hint` | Text "Double-click to add a note" | The board has no notes |
| `connection-banner` | Text "Disconnected, retrying" | The provider is not connected |
| `sign-in` | **Sign in** button | Sign-in is on and the person has no session |
| `user-name` | The signed-in person's name | The person has a session |
| `sign-out` | **Sign out** button | The person has a session |
| `remote-cursor` | Arrow and name label of another person | A peer has a cursor on the board |

## Test hook: `window.__board`

canvas-web sets `window.__board` after it creates the PixiJS view. It removes the hook on unmount.

- `listNotes()` returns the notes from board-model.
- `camera()` returns the camera as `{ x, y, zoom }`.
- `setNoteText(id, text)` writes the note text through board-model.
- `remoteCursors()` returns each drawn remote cursor as `{ name, colour, x, y }` in world units.
