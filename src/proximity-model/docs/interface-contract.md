---
title: "Proximity model interface contract"
summary: "The exported functions, types, and constants of proximity-model."
---
# Interface contract

The package exports these names from `src/index.ts`. No function throws.

## Types

- `Point`: `x` and `y`, in the app's units.
- `AudioPoint`: `x`, `y`, and `z`, for the Web Audio API.
- `Distances`: `reference`, `fadeStart`, `silence`, and `close`, in the app's units.

## Checks

- `POINT_LIMIT` is 1e9, the largest absolute coordinate and the largest distance.
- `parsePoint(value)` returns a `Point` with no other field. It returns `undefined` unless both numbers are finite and within the limit.
- `parseDistances(value)` returns `Distances` with no other field. It returns `undefined` unless 0 < `reference` <= `fadeStart` < `silence` <= `close` <= `POINT_LIMIT`.

## Rules

- `distanceBetween(a, b)` returns the distance, or `null` when either point is `null`.
- `inRange(distance, open, distances)` is true up to `silence` for a new voice, and up to `close` for an open one. An unknown distance is out of range.
- `rangeGain(distance, distances)` returns 1 up to `fadeStart`, then falls in a line to 0 at `silence`.
- `audioPosition(point)` maps `x` to audio `x` and `y` to audio `z`.
- `nearestInRange(self, others, open, distances, limit)` returns the ids in range, nearest first, up to `limit`. An open voice stays up to `close`.

## Messages

- `ClientFrame` and `ServerFrame` name every message of the live socket. `src/proximity-server/docs/live-protocol.md` holds their rules.
- `CONTRACT_VERSION` is the one version of the service, the SDK, and the contract (ADR-0111).
- `contractMajor(version)` returns the first number of a version, or `undefined` for a text that is no version.
- `CLOSE_CODES` holds the codes with which the service ends a socket.
