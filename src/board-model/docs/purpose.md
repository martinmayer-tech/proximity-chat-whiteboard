---
title: "Board model purpose"
summary: "What board-model does, and what it does not own."
---
# Purpose

`board-model` defines the Yjs schema for a board. It provides typed functions that create, move, edit, and list notes. `canvas-web` writes notes through these functions.

The component validates note input. It rejects non-finite positions, sizes outside 40 to 2,000, text over 2,000 characters, invalid colours, and invalid ids.

It also defines the presence schema for cursors. It checks each cursor. It stamps a state with a given user and picks a stable colour per user.

It owns no stored data. This component has no `data-contract.md`.

## Not responsible for

- Storing or transmitting documents. `sync-server` owns each board document.
- Rendering. `canvas-web` draws notes.
- Sending presence. `sync-server` relays it and `canvas-web` uses it.
- Voice. The proximity service holds the voice states (ADR-0103).
- Sign-in and note deletion.
