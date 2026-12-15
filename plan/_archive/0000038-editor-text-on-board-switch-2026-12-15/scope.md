---
title: "Scope - Editor text on board switch"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.45.0"
---
# Scope - Editor text on board switch

**Feature:** 0000038-editor-text-on-board-switch
**Version:** 0.45.0

## In Scope

- A flush step that `createSync` runs before it destroys the document.
- The board view commits the open editor in that step.

## Out of Scope

- Text typed while the page closes.
- Undo.

## Deferred

- Nothing deferred.
