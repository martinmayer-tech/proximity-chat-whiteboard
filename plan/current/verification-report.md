---
title: "Verification Report - 0000029-bundle-split"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000029-bundle-split

## What ran

- Vitest for `canvas-web` in Node, with two real production builds, in the working tree and in a clean clone.
- A real `sync-server` and `vite preview` on a fresh production build, driven by Playwright in Chromium.
- A mutation run with a PixiJS chunk group, and a red run with the config before the split.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 size rule | Unit run | verified | `test-req-001-chunk-groups.test.ts:17` passes |
| REQ-001 | AC-2 named chunks | Build run | verified | `test-req-001-chunk-groups.test.ts:23` passes. The chunks are `react` 218 214, `sync` 108 955, and `auth` 67 451 bytes |
| REQ-001 | AC-3 no large chunk | Build run | verified | `test-req-001-chunk-groups.test.ts:29` passes. The largest chunk is `react` at 218 214 bytes, and the entry chunk is 207 493 bytes |
| REQ-002 | AC-1 preload rule | Unit run | verified | `test-req-002-renderers-on-demand.test.ts:16` passes |
| REQ-002 | AC-2 built page | Build run | verified | `test-req-002-renderers-on-demand.test.ts:25` passes. A PixiJS group made it fail |
| REQ-003 | AC-1 chunks load | Browser run | verified | `test-req-003-split-page-board.spec.ts:15` passes, and failed against the unsplit build |
| REQ-003 | AC-2 board works | Browser run | verified | `test-req-003-split-page-board.spec.ts:34` passes with no policy violation |
| NFR-001 | Largest chunk 500 000 bytes or less | Build run | verified | As REQ-001 AC-3 |

Before the split, the entry chunk measured 752 kB. The first load still fetches about the same bytes, now in seven files that a release can cache apart.
