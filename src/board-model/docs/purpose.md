---
title: "Board model purpose"
summary: "What board-model does, and what it does not own."
---
# Purpose

`board-model` defines the Yjs schema for a board. It provides typed functions that create, move, edit, and list notes. `canvas-web` writes notes through these functions.

The component validates note input. It rejects non-finite positions, sizes outside 40 to 2,000, text over 2,000 characters, invalid colours, and invalid ids.

It owns no stored data. This component has no `data-contract.md`.

## Not responsible for

- Storing or transmitting documents. `sync-server` owns each board document.
- Rendering. `canvas-web` draws notes.
- Durable storage. That arrives in 0000002-board-persistence.
- Sign-in, cursors, voice, and note deletion.
