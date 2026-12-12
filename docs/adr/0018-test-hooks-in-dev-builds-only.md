---
title: "ADR 0018: Test hooks in dev builds only"
summary: "canvas-web sets window.__board and window.__voice only when import.meta.env.DEV holds, so production bundles drop them."
status: "proposed"
component: "canvas-web"
version: "0.12.0"
---
# ADR-0018 - Test hooks in dev builds only

**Feature:** 0000026-production-build-hardening
**Decided by:** agent
**Date:** 2026-12-12T01:42:10Z

## Context

`App.tsx` sets `window.__board` and `window.__voice` in every build. Any script on the page can drive notes and the voice mesh through them (S-008, S-1002). The e2e suites run on the Vite dev server and read both hooks.

## Decision

- `App.tsx` sets both hooks only when `import.meta.env.DEV` holds.
- Vite replaces the flag with `false` in a build. The bundler then drops the hook code and the names.
- A unit test builds the page and checks the bundle holds neither name. An e2e test checks the built page leaves both unset.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A `VITE_TEST_HOOKS` flag | Tests could run against a built page with hooks | A deployment could set the flag by mistake | The suites already run on the dev server |
| Keep the hooks and freeze them | No build split | Page scripts still read board state | The goal asks for no hooks |

## Consequences

**Positive:**
- Production pages expose no test hooks. S-008 and S-1002 close.

**Negative:**
- Tests of the built page must drive it through the UI only.

**Risks:**
- A new hook outside the guard would ship. The bundle check names both hooks, and code review covers new ones.
