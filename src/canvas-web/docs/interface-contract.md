---
title: "Interface contract - canvas-web"
summary: "Inputs, outputs, test identifiers, and the test hook that canvas-web exposes."
---
# Interface contract

## Board name from the URL hash

`boardNameFromHash` in `src/board-name.ts` reads `location.hash`. It removes the leading `#` and lowercases the rest. If the result matches `^[a-z0-9-]{1,64}$`, the board name is `board:{id}`. Otherwise the board name is `board:lobby`.

- `#team-a` gives `board:team-a`.
- An empty hash gives `board:lobby`.

A `hashchange` event remounts the board with the new name.

## Sync URL

`VITE_SYNC_URL` sets the sync-server WebSocket URL. Vite reads it at build time. When it is unset, the URL defaults to `ws://{hostname}:1234`, where `hostname` is `location.hostname`.

## Outputs

canvas-web opens a `HocuspocusProvider` for the board name. The provider syncs a Yjs document with sync-server.

## Test identifiers

| `data-testid` | Element | Shown when |
|---|---|---|
| `board-canvas` | PixiJS canvas | The board mounts |
| `note-editor` | Textarea over a note | A note is in edit mode |
| `empty-hint` | Text "Double-click to add a note" | The board has no notes |
| `connection-banner` | Text "Disconnected, retrying" | The provider is not connected |

## Test hook: `window.__board`

canvas-web sets `window.__board` after it creates the PixiJS view. It removes the hook on unmount.

- `listNotes()` returns the notes from board-model.
- `camera()` returns the camera as `{ x, y, zoom }`.
- `setNoteText(id, text)` writes the note text through board-model.
