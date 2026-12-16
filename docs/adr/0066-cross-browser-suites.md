---
title: "ADR 0066: Cross-browser suites"
summary: "`PW_CROSS=1` adds Firefox and WebKit projects for the voice and sign-in specs, and a CI job runs them."
status: "proposed"
component: "canvas-web"
version: "0.54.0"
---
# ADR-0066 - Cross-browser suites

**Feature:** 0000068-cross-browser-suites
**Decided by:** agent
**Date:** 2026-12-16T21:29:31Z

## Context

Every browser test ran in Chromium only (ADR-0064).

## Decision

- Both configs add Firefox and WebKit projects when `PW_CROSS=1`.
- They run the voice mesh, live cursor, and sign-in specs.
- A `cross-browser` CI job runs them with Keycloak.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Run every spec in every engine | Widest cover | Positional tests need Chromium's fake audio file | They would fail for test reasons |
| Leave Chromium only | Fast CI | Firefox and Safari users stay untested | The third goal asks for them |

## Consequences

**Positive:**
- Voice and sign-in run in three engines.

**Negative:**
- CI runs longer.

**Risks:**
- An engine may need set-up only CI can show.
