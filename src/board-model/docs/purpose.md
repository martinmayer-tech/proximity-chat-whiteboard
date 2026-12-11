---
title: "Board model purpose"
summary: "What board-model does, and what it does not own."
---
# Purpose

`board-model` defines the Yjs schema for a board. It provides typed functions that create, move, edit, and list notes. `canvas-web` writes notes through these functions.

The component validates note input. It rejects non-finite positions, sizes outside 40 to 2,000, text over 2,000 characters, invalid colours, and invalid ids.

It also defines the presence schema for cursors and voice. It checks cursors and voice states, including the voice position (ADR-0011). It stamps a state with a given user and picks a stable colour per user.

It defines the voice signal schema. It checks the signals that voice peers send each other through `sync-server` (ADR-0009).

It owns no stored data. This component has no `data-contract.md`.

## Not responsible for

- Storing or transmitting documents. `sync-server` owns each board document.
- Rendering. `canvas-web` draws notes.
- Sending presence or signals. `sync-server` relays them and `canvas-web` uses them.
- Audio and peer connections. `canvas-web` runs the voice mesh.
- Sign-in and note deletion.
