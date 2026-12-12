---
title: "Discovery - 0000029-bundle-split"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000029-bundle-split

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fourteen shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 15` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.14.0`
- Prior features (`plan/_archive/`): 0000001 to 0000007, and 0000022 to 0000028.
- Constraining ADRs (unless superseded): ADR-0004 (build target), ADR-0017 (Content-Security-Policy), and ADR-0018 (test hooks in dev builds only).
- Component / data-ownership map (`docs/`): `canvas-web` owns the page bundle. No data changes.
- The `canvas-web` build emits one entry chunk of 752 kB, and Vite warns that it is over 500 kB (backlog 0000012).
- PixiJS already loads its renderers on demand: WebGL, WebGPU, and 2D canvas chunks of 17 kB to 59 kB each.
- A trial build with Rolldown `codeSplitting` groups for React, the sync libraries, and `oidc-client-ts` gave chunks of 218 kB, 109 kB, and 67 kB. The entry chunk fell to 207 kB, and no chunk passed 500 kB.
- A trial group for PixiJS drew its renderer chunks back into one 575 kB chunk, over the limit.
- The built page loads every chunk from `'self'`, so the Content-Security-Policy of ADR-0017 needs no change.
