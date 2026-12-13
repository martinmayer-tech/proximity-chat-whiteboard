---
title: "ADR 0043: Note edit limits"
summary: "Note edits keep a merged note's length, begin in one walk, commit once, drop embeds, and keep line ends."
status: "accepted"
component: "board-model"
version: "0.34.0"
---
# ADR-0043 - Note edit limits

**Feature:** 0000061-note-edit-limits
**Decided by:** agent
**Date:** 2026-12-13T12:29:43Z

## Context

The pass 3 hunt found five gaps in the note text rules (P3-MODEL-1 to P3-MODEL-3, P3-API-2, P3-CANVAS-3).

## Decision

- `commit` and `setNoteText` accept text up to the larger of 2,000 characters and the note's length.
- `beginTextEdit` records item runs in one walk and builds anchors at commit.
- A `TextEdit` commits once. A later call returns false.
- `setNoteText` replaces a text with an embed even when the visible text matches.
- `commit` treats CR and CRLF as LF and maps the range back onto the start text.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Cut a merged note to 2,000 characters on edit | Keeps one limit | Drops another person's text without a word | The length rule keeps every character |
| Rebase the edit after each commit | Allows several commits | Needs the person's text and the current text in step | No caller commits twice |
| Normalise line ends in `canvas-web` | Keeps `board-model` unaware of textareas | Each client repeats the rule | `commit` serves the editor only |

## Consequences

**Positive:**
- A merged length no longer loses an edit. Long notes open at once, and a look changes nothing.

**Negative:**
- `commit` now carries editor line-end rules.

**Risks:**
- The walk reads Yjs item fields that a Yjs update could rename.
