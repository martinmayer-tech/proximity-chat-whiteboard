---
title: "Feature Brief - 0000026-production-build-hardening"
summary: "canvas-web ships with a Content-Security-Policy, and its production build holds no test hooks."
---
# Feature Brief - Production build hardening

## Business Goal

The next goal in the north star asks for a Content-Security-Policy and no test hooks before a hosted deployment. Today nginx sends no security headers (S-010). Every build also exposes `window.__board` and `window.__voice` to page scripts (S-008, S-1002).

## Features

- US-001: As an operator, I want the page to load scripts and open connections only from known origins, so that injected code stays inert.
- US-002: As an operator, I want production builds free of test hooks, so that page scripts lose that back door.

## Target Architecture

### Components

`canvas-web` only. A new `csp.ts` builds the policy, and a Vite plugin writes it into the built page. `nginx.conf` adds the frame rule. `App.tsx` sets the test hooks only in dev builds.

### Data Ownership

No change. `canvas-web` owns no stored data.

### Integration Points

None new. The policy names the sync server and the OIDC provider that the page already uses.

## Stack

Unchanged. Vite 8.4, PixiJS 8.23, and nginx 1.29.

## Scope Boundaries

### In Scope

- A policy in a `<meta>` tag of the built page, with `connect-src` for the sync URL and the OIDC authority.
- A `frame-ancestors 'none'` header from nginx.
- PixiJS rendering without `'unsafe-eval'`.
- Test hooks only in dev builds.

### Out of Scope

- Other security headers such as HSTS. TLS ends at the host's proxy.
- A policy for `sync-server`, which serves no pages.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The built page logs no policy violation while it draws the board, adds a note, and syncs.
- The policy allows no `'unsafe-eval'` and no inline scripts.

## Scenario Paths

- Happy path: the built page loads under the policy, draws the board, and syncs notes.
- Failure path: injected script from another origin, or inline script, does not run.

## Acceptance Criteria

1. The built page carries a policy that allows scripts from its own origin only and connections to its sync server and OIDC provider only.
2. The built page draws the board and syncs a new note with no policy violation.
3. The built page sets neither `window.__board` nor `window.__voice`, and its bundle holds neither name.
