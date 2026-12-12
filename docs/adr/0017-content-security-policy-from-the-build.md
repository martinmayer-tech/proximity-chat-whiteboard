---
title: "ADR 0017: Content-Security-Policy from the build"
summary: "The Vite build writes the policy into the page as a meta tag, from the sync URL and OIDC authority it already knows. nginx adds the frame rule."
status: "proposed"
component: "canvas-web"
version: "0.12.0"
---
# ADR-0017 - Content-Security-Policy from the build

**Feature:** 0000026-production-build-hardening
**Decided by:** agent
**Date:** 2026-12-12T01:42:10Z

## Context

The page runs with no Content-Security-Policy (S-010). Its `connect-src` must name the sync server and the OIDC provider. The build reads both from `VITE_SYNC_URL` and `VITE_OIDC_AUTHORITY`. The nginx image holds only the built files and a fixed config. PixiJS 8 builds shader code with `new Function` unless the app imports `pixi.js/unsafe-eval`.

## Decision

- `contentSecurityPolicy` in `csp.ts` builds the policy from the sync URL and the authority. It is a pure function with unit tests.
- A Vite plugin with `apply: "build"` writes the policy into `index.html` as a `<meta http-equiv="Content-Security-Policy">` tag.
- `script-src 'self'` allows no inline script and no eval. `main.tsx` imports `pixi.js/unsafe-eval` so PixiJS needs no eval.
- With no sync URL, `connect-src` allows `ws://*:1234` and `wss://*:1234`, to match the page's own fallback.
- nginx sends `Content-Security-Policy: frame-ancestors 'none'`, because a meta policy can't carry that directive.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Full policy as an nginx header from a template | One policy in one place, and the operator can set it at run time | The sync URL is fixed at build time, so two settings must agree | The build already holds the values the policy needs |
| `'unsafe-eval'` in `script-src` for PixiJS | No extra import | Lets injected code use eval | PixiJS ships a module that removes the need |
| `connect-src 'self' ws: wss:` | Works for any sync host | Allows a socket to any host | The build knows the one host |

## Consequences

**Positive:**
- Injected inline script and script from other origins does not run. S-010 closes.

**Negative:**
- The dev server sends no policy, so only tests of the built page catch a missing source.

**Risks:**
- A new connection target needs a policy update. The e2e test of the built page fails on any violation.
