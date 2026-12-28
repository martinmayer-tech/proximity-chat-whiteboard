---
title: "Board model dependencies"
summary: "The runtime and development dependencies of board-model, and which components import it."
---
# Dependencies

## Runtime

- `yjs` 13.6.33. This is the only runtime dependency.

## Development

- `typescript` 5.9.3.
- `vitest` 5.1.2.

## Consumers

- `canvas-web` imports `board-model` in its source. It writes notes through the functions.
- `canvas-web` reads relayed cursors through `readPresence`. It cleans the names of the voice roster through `visibleName`.
- `sync-server` stamps each awareness state through `stampPresence` and `PRESENCE_MAX_BYTES`. Its tests also write notes.

The package does not import a network, storage, or rendering library.
