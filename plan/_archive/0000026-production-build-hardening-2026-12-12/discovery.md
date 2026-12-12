---
title: "Discovery - 0000026-production-build-hardening"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000026-production-build-hardening

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eleven shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 12` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.11.0`
- Prior features (`plan/_archive/`): 0000001 to 0000007, and 0000022 to 0000025.
- Constraining ADRs (unless superseded): ADR-0004 (build target), ADR-0007 (sign-in off with no authority).
- Component / data-ownership map (`docs/`): `canvas-web` owns the page and its build. It owns no stored data.
- `nginx.conf` sends no security headers. Backlog 0000015 and finding S-010 of 0000001 ask for a policy.
- `App.tsx` sets `window.__board` and `window.__voice` in every build. Findings S-008 of 0000001 and S-1002 of 0000024 ask to gate them.
- The page connects to the sync URL from `VITE_SYNC_URL`, or to `ws://{host}:1234` when unset. With sign-in on, `oidc-client-ts` fetches from `VITE_OIDC_AUTHORITY`.
- PixiJS 8.23 builds shader sync code with `new Function`. The `pixi.js/unsafe-eval` module swaps in code that needs no eval.
- The e2e suites run on the Vite dev server, where `import.meta.env.DEV` is true.
- The compose CI job fetches the page from nginx with `curl`.
