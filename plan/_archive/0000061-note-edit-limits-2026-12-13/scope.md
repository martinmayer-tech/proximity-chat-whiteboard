---
title: "Scope - Note edit limits"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.34.0"
---
# Scope - Note edit limits

**Feature:** 0000061-note-edit-limits
**Version:** 0.34.0

## In Scope

- Edits that don't grow a merged note past its length.
- One walk over the text when an edit begins.
- A single commit per `TextEdit`.
- An embed repair when the visible text matches.
- Line end mapping in `commit`.

## Out of Scope

- A page message for an edit over the limit.
- Rich text.

## Deferred

- Nothing deferred.
