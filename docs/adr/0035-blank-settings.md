---
title: "ADR 0035: Blank settings"
summary: "A blank setting means unset, each setting gets checked at startup, and the token check accepts the issuer with or without a trailing slash."
status: "proposed"
component: "sync-server"
version: "0.27.0"
---
# ADR-0035 - Blank settings

**Feature:** 0000045-startup-settings
**Decided by:** agent
**Date:** 2026-12-12T14:49:41Z

## Context

Compose and Docker pass an unset host variable as an empty string. `sync-server` read a blank `PORT` as 0 and a blank `HOST` as every interface. It accepted an issuer with no scheme, and refused every token when the issuer setting ended in a slash. The page built blank `VITE_` values in as empty strings.

## Decision

- Every `sync-server` setting treats a blank value as unset, through `readSettings(env)`.
- `PORT` must be 0 to 65535, where 0 asks for a free port. `OIDC_ISSUER` and `OIDC_JWKS_URL` must use `http` or `https`.
- The settings drop a trailing slash from the issuer. The token check accepts `iss` with and without one.
- The page treats blank build values as unset, and the `canvas-web` image takes `VITE_SYNC_URL` as a build argument.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Refuse blank values | Loud | Compose passes blanks for unset host variables | Blank already means unset for `AGENT_TOKEN_SECRET` |
| Match the issuer exactly | Strict | Keycloak leaves out the slash and other providers keep it | Both forms name one authority |
| Read build values at run time | One image for all hosts | Needs a served settings file and a CSP change | A build argument fits ADR-0017 |

## Consequences

**Positive:**
- A blank setting never widens what the server listens on, and a bad issuer stops startup.

**Negative:**
- A setting that fails its check now stops startup, where before some passed.

**Risks:**
- A deployment that relied on a blank `HOST` now listens on 127.0.0.1 only. The docs say to set `HOST=0.0.0.0`.
