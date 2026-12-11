# Changelog (0000001-shared-canvas-skeleton, 11 DEC 2026)

**Feature:** Shared infinite canvas
**Version:** 0.1.0
**PR:** [#1](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/1). The north-star skill sets the link in its post-merge commit.

## What changed

- A pnpm workspace with three components under `src/`.
- `board-model` defines the `notes` Yjs root. Its typed functions create, move, edit, and list notes, and validate each field.
- `sync-server` hosts one Yjs document per board name over Hocuspocus 4.10. It refuses invalid names and unlisted browser origins. It serves `GET /healthz` and writes JSON logs.
- `canvas-web` renders the board with PixiJS 8 in React 19. People pan, zoom, add notes by double-click, edit text, and drag notes. A banner shows while the connection is down.
- Docker Compose runs the stack on 127.0.0.1. The `app-ci` workflow runs type checks, Vitest, Playwright, and a Compose smoke test.

## Why

The north star needs people to meet on one live board before cursors and voice can place them. This walking skeleton proves the whole stack end to end.

## Deviations

- The session had no Docker daemon. Local checks used the host toolchain, and CI builds the images (ADR-0004).
- Each image uses a `Dockerfile.dockerignore`, and the repo has no `.npmrc`. The `gate-write` hook does not match extensionless dot files.
- P2 added a duplicate id refusal and merged text edits to `board-model` after review. P2 added a JSON error log line to `sync-server`.
- P3 added an Origin allowlist, a local default bind, and a 1 MiB message cap to `sync-server`.
- `origin/main` does not exist, so the docs ship check used the north-star commit as its base.

## Validation results

- 49 tests pass in a clean clone: 21 `board-model`, 13 `canvas-web` unit, 11 `sync-server`, 4 end-to-end.
- Sync latency p95 was 191 to 214 ms against a 500 ms target.
- The security review found no critical or high issue. `pnpm audit` found no known vulnerabilities.
- REQ-005 AC-1 and AC-2 run in CI. The session could not run Compose.

## Skipped phases

None
