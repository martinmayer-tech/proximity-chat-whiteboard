---
title: "ADR 0021: Library chunk groups"
summary: "canvas-web splits React, the sync libraries, and the sign-in library into named chunks, leaves PixiJS to its own split, and tests a 500 kB limit per chunk."
status: "accepted"
component: "canvas-web"
version: "0.15.0"
---
# ADR-0021 - Library chunk groups

**Feature:** 0000029-bundle-split
**Decided by:** agent
**Date:** 2026-12-12T02:35:08Z

## Context

The `canvas-web` build emits one 752 kB entry chunk, and Vite warns past 500 kB. PixiJS already splits its renderers into chunks that load on demand. Backlog 0000012 suggests a PixiJS chunk through the Rolldown `codeSplitting` option. A trial PixiJS group drew the renderer chunks back into one 575 kB chunk.

## Decision

- `vite.config.ts` sets `build.rolldownOptions.output.codeSplitting.groups` with three groups: `react`, `sync`, and `auth`.
- PixiJS gets no group. Its own split keeps the renderers on demand.
- No JavaScript chunk may pass 500 kB before compression. A unit test builds the page and fails on any larger chunk.
- A unit test checks that the built page preloads no PixiJS renderer chunk.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One `pixi` group, as backlog 0000012 suggests | One cacheable PixiJS file | Pulls the renderers in eagerly at 575 kB, over the limit | Bigger first load and over the limit |
| Load the board view with a dynamic import | Smaller entry chunk | The board starts later, and the page fetches PixiJS anyway | No gain, because every page draws a board |
| Load `oidc-client-ts` only when sign-in is on | 67 kB less on an open stack | Changes the start order of `auth.ts` | Out of scope for a build change |
| Raise `chunkSizeWarningLimit` | One line | Hides the size, splits nothing | Fails the north-star goal |

## Consequences

**Positive:**
- A release that changes only app code leaves the library chunks cached. No chunk passes 500 kB, and the build warning goes.

**Negative:**
- The first load makes more requests: seven script files in place of one.

**Risks:**
- A Vite upgrade that renames `codeSplitting` drops the groups. The bundle test then fails.
