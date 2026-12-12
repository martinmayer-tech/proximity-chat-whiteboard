---
title: "Scope - Production build hardening"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.12.0"
---
# Scope - Production build hardening

**Feature:** 0000026-production-build-hardening
**Version:** 0.12.0

## In Scope

- `contentSecurityPolicy` in `csp.ts`, and a build plugin that writes it into `index.html`.
- `pixi.js/unsafe-eval` in `main.tsx`.
- A `frame-ancestors 'none'` header in `nginx.conf`.
- Test hooks only in dev builds.
- A `vite preview` server in the e2e config, and a compose smoke check for the header and the tag.

## Out of Scope

- HSTS and other headers. TLS ends at the host's proxy.
- A policy for `sync-server`, which serves no pages.

## Deferred

- Nothing deferred.
