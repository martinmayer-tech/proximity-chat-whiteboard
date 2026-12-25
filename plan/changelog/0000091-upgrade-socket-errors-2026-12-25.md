# Changelog (0000091-upgrade-socket-errors, 25 DEC 2026)

**Feature:** Upgrade socket errors
**Version:** 0.70.0
**PR:** [#90](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/90)

## What changed

- `onUpgrade` in `sync-server` adds a socket error listener before any other step.
- A new test resets 20 refused upgrades on each `/api/` path and checks that the server still answers.

## Why

A security scan on 2026-12-25 found that a client with no token could stop `sync-server`. The client sent an upgrade under `/api/` and reset the connection. The failed write raised an uncaught error, and `main.ts` exits on one.

## Deviations

- The human asked for this fix ahead of the roadmap, so it ran outside the P0 to P4 phases.

## Validation results

- Before the fix, Vitest saw 40 uncaught `EPIPE` errors. After it, none.
