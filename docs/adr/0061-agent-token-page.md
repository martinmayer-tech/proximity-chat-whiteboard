---
title: "ADR 0061: Agent token page"
summary: "The token routes answer cross-origin calls from allowed origins, and `canvas-web` gains a token panel."
status: "accepted"
component: "canvas-web"
version: "0.51.0"
---
# ADR-0061 - Agent token page

**Feature:** 0000033-agent-token-page
**Decided by:** agent
**Date:** 2026-12-15T05:17:12Z

## Context

People manage agent tokens through HTTP routes only (backlog 0000033). The page lives on another origin.

## Decision

- The token routes answer OPTIONS with 204 for allowed origins and add `Access-Control-Allow-Origin`.
- `canvas-web` gains a token client and a panel for signed-in people.
- The page policy allows the sync HTTP origin.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Proxy the API through the page server | Same origin | Needs nginx and dev server rules | Two proxies to keep in step |
| Keep the command line only | No change | People need a tool | The north star wants agents easy to add |

## Consequences

**Positive:**
- People manage agent tokens on the page.

**Negative:**
- The token routes accept cross-origin calls from listed origins.

**Risks:**
- A wrong origin list would block the panel.
