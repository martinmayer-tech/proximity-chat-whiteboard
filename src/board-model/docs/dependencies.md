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
- `sync-server` lists `board-model` as a dependency. It imports the package in its test suite only.

The package does not import a network, storage, or rendering library.
