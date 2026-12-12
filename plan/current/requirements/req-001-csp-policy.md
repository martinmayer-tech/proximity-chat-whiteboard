---
title: "Requirement: REQ-001 - CSP policy"
summary: "A pure function builds the page's Content-Security-Policy from the sync URL and the OIDC authority."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-001 - CSP policy

**Feature:** 0000026-production-build-hardening
**Source:** US-001
**Priority:** must-have

## User Story

As an operator, I want the page to load scripts and open connections only from known origins, so that injected code stays inert.

## Functional Requirements
- `csp.ts` exports `contentSecurityPolicy({ syncUrl, oidcAuthority })`, which returns the policy text.
- `script-src`, `style-src`, and `default-src` allow `'self'` only.
- `connect-src` allows `'self'`, the sync URL origin, and the authority origin.

## Acceptance Criteria
- [ ] AC-1: Known origins
  - Given the sync URL `wss://sync.example.com/board` and the authority `https://id.example.com/realms/w`
  - When the policy builds
  - Then `connect-src` lists `'self'`, `wss://sync.example.com`, and `https://id.example.com`, and `frame-src` and `form-action` allow the authority origin
- [ ] AC-2: Fallbacks
  - Given no sync URL and no authority
  - When the policy builds
  - Then `connect-src` lists `'self'`, `ws://*:1234`, and `wss://*:1234`, and `frame-src` is `'none'`
- [ ] AC-3: No unsafe sources
  - Given any input
  - When the policy builds
  - Then it holds no `'unsafe-` keyword, and `object-src` is `'none'`

## Non-Functional Requirements
- NFR-002.

## Dependencies
- None.

## Input Validation

- [ ] Input source: `VITE_SYNC_URL` and `VITE_OIDC_AUTHORITY` at build time
- [ ] Allowed character pattern: a URL that `new URL` parses
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a value that does not parse fails the build
- [ ] Logging policy: none
