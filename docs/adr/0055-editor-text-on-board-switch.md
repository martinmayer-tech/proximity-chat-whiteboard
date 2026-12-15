---
title: "ADR 0055: Editor text on board switch"
summary: "`createSync` runs registered flushes before it destroys the document, and the board view commits the open editor in one."
status: "accepted"
component: "canvas-web"
version: "0.45.0"
---
# ADR-0055 - Editor text on board switch

**Feature:** 0000038-editor-text-on-board-switch
**Decided by:** agent
**Date:** 2026-12-15T04:24:02Z

## Context

The bug hunt found that a board switch throws the open editor's text away (backlog 0000038).

## Decision

- `Sync` gains `beforeDestroy(flush)`.
- `destroy` runs each flush, catching errors, before it destroys the provider and document.
- The board view registers a flush that commits the open editor.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Commit in the board view's own cleanup | Smallest change | The document is already gone when it runs | React runs the sync cleanup first |
| Keep the document until the view is gone | No hook | Couples two effects' order | A flush keeps the order explicit |

## Consequences

**Positive:**
- No typed text goes missing on a board switch.

**Negative:**
- `Sync` carries one more method.

**Risks:**
- A slow socket may lose the last update, which the offline copy then holds.
