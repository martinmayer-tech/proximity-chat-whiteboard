---
title: "ADR 0026: Merged note text edits"
summary: "Text diffs keep surrogate pairs whole, and the note editor commits only the person's own change through Yjs relative positions."
status: "accepted"
component: "board-model"
version: "0.19.0"
---
# ADR-0026 - Merged note text edits

**Feature:** 0000034-note-text-integrity
**Decided by:** agent
**Date:** 2026-12-12T09:01:56Z

## Context

`setNoteText` diffs UTF-16 code units. An edit between two emoji that share a high surrogate splits the pair, and Yjs stores each half as U+FFFD. The note editor in `canvas-web` writes its whole value on close, so it erases edits that others made while it was open.

## Decision

- `setNoteText` widens its changed range to whole surrogate pairs. `listNotes` never cuts inside a pair.
- `board-model` exports `beginTextEdit(doc, id)`. It keeps the start text and a relative position for each index.
- `commit(text)` replaces only the range that the person changed, mapped through the relative positions. An unchanged text writes nothing.
- The note editor opens a text edit and commits through it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Skip the write when the text is unchanged | Small change | A real edit still erases concurrent edits elsewhere | Fixes one case only |
| Write each keystroke to Yjs | Live merge | The textarea doesn't show remote changes, so the next diff erases them | Needs a bound text editor |
| Bind the textarea to Y.Text with a library | Full live editing | A new dependency and a new editor | Larger than this fix |

## Consequences

**Positive:**
- Emoji survive every edit. Concurrent edits outside a person's change survive.

**Negative:**
- An open editor holds one relative position per character.

**Risks:**
- Two people who change the same range: the later commit wins that range.
