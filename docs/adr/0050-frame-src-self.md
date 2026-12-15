---
title: "ADR 0050: Frame source self"
summary: "With sign-in on, the policy allows frames from the page's own origin and the sign-in origin."
status: "proposed"
component: "canvas-web"
version: "0.40.0"
---
# ADR-0050 - Frame source self

**Feature:** 0000052-frame-src-self
**Decided by:** agent
**Date:** 2026-12-15T03:40:36Z

## Context

The bug hunt found that `frame-src` blocks the last step of silent renewal (backlog 0000052).

## Decision

- With sign-in on, `frame-src` lists `'self'` and the sign-in origin.
- With sign-in off, `frame-src` stays `'none'`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Turn off iframe renewal | No frames at all | A failed refresh token then signs the person out | Renewal is part of ADR-0007 |
| Add a renewal page path only | Narrower | CSP sources can't name a path on the own origin with `'self'` | The full origin is the same trust |

## Consequences

**Positive:**
- Silent renewal can finish.

**Negative:**
- The policy allows same-origin frames when sign-in is on.

**Risks:**
- None beyond same-origin frames.
