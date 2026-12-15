---
title: "ADR 0059: Note text overflow"
summary: "The board view masks each note's text with the note shape."
status: "accepted"
component: "canvas-web"
version: "0.49.0"
---
# ADR-0059 - Note text overflow

**Feature:** 0000049-note-text-overflow
**Decided by:** agent
**Date:** 2026-12-15T04:59:26Z

## Context

The bug hunt found that long note text spills over other content (backlog 0000049).

## Decision

- Each note container gains a mask shape with the note's size.
- The text uses it as its mask.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Cut the text with an ellipsis | Shows a cut | Needs text measuring per redraw | A mask costs less |
| Grow the note | Shows all text | Changes the shared note size | Notes would move under others |

## Consequences

**Positive:**
- Notes never cover each other with text.

**Negative:**
- Hidden text shows only in the editor.

**Risks:**
- A mask adds one draw step per note.
