---
title: "ADR 0052: Token name format characters"
summary: "Token names refuse control, format, surrogate, and separator characters."
status: "proposed"
component: "sync-server"
version: "0.42.0"
---
# ADR-0052 - Token name format characters

**Feature:** 0000047-token-name-format-chars
**Decided by:** agent
**Date:** 2026-12-15T03:57:45Z

## Context

The bug hunt found that token names can hold bidi controls, zero-width characters, and lone surrogates (backlog 0000047).

## Decision

- The name pattern refuses `\p{Cc}`, `\p{Cf}`, `\p{Cs}`, `\p{Zl}`, and `\p{Zp}`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Strip the characters | No refusal | The stored name differs from the request | A refusal shows the person the problem |
| Allow Latin letters only | Smallest set | Refuses names in other scripts | People name tokens in their own language |

## Consequences

**Positive:**
- Agent names show as written.

**Negative:**
- Emoji with joiners can't name a token.

**Risks:**
- Tokens issued earlier keep their names until they expire.
