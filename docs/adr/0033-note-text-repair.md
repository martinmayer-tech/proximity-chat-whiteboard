---
title: "ADR 0033: Note text repair"
summary: "A note's text must be exactly a Y.Text, writers replace a text with embeds, and writers store only well-formed text."
status: "proposed"
component: "board-model"
version: "0.25.0"
---
# ADR-0033 - Note text repair

**Feature:** 0000043-note-text-schema
**Decided by:** agent
**Date:** 2026-12-12T10:43:38Z

## Context

ADR-0026 writes each edit as its changed range, measured in string offsets. Another client can store an embed or a `Y.XmlText` through raw Yjs. An embed takes one Yjs index but no string offset, so later edits land in the wrong place. A `Y.XmlText` shows its markup as text. Yjs also turns a lone surrogate into U+FFFD on the wire only, so replicas disagree.

## Decision

- A note's text must be exactly a `Y.Text`. Any other type makes the note malformed, so readers skip it and writers throw.
- Readers show only the string parts of a text.
- A writer replaces the whole text when it holds an embed. A plain text keeps the changed-range rule.
- Writers turn each lone surrogate into U+FFFD before they store text.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Refuse edits to a text with an embed | No data change | Another client could lock any note | People must stay able to edit |
| Map string offsets past each embed | Keeps the embed | Complex, and the embed stays invisible | No client needs embeds |
| Refuse lone surrogates | Clear error | An editor commit would fail on pasted text | U+FFFD matches what the wire gives |
| Check raw updates in `sync-server` | Stops bad data at the door | Decodes every update, and old boards stay bad | The model repairs on the next edit |

## Consequences

**Positive:**
- Edits stay exact, and every replica reads the same text.

**Negative:**
- An edit on a text with an embed replaces it whole, which can drop a concurrent edit.

**Risks:**
- Yjs may change how it counts format marks. REQ-001 adds one beside the embed.
