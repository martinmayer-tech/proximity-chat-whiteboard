---
title: "Data Contract: sync-server"
summary: "Defines the precise schema and relationships of data owned by this component."
status: "active"
version: "0.1.0"
---
# Data Contract - sync-server

**Component:** sync-server
**Feature:** 0000001-shared-canvas-skeleton
**Owner:** sync-server
**Schema Version:** 0.1.0

> This is the authoritative schema definition for this component's data. `board-model` defines the shape in code.

## Tables

The data lives in one Yjs document per board, not in tables. Storage stays in memory until 0000002-board-persistence.

### Yjs root `notes` (`Y.Map<Y.Map>`)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| key | string | no | random id | 1 to 64 characters of `[A-Za-z0-9_-]` |
| x | number | no | none | finite |
| y | number | no | none | finite |
| w | number | no | 200 | finite, 40 to 2000 |
| h | number | no | 120 | finite, 40 to 2000 |
| text | Y.Text | no | empty | at most 2,000 characters |
| colour | string | no | `#ffe58a` | matches `^#[0-9a-f]{6}$` |

**Indexes:**
- The map key is the note id.

**Relationships:**
- None.

## Invariants

- Only `board-model` functions write the `notes` root.
- A reader skips a note that breaks a constraint.
- A reader cuts merged text to 2,000 characters.
- A note id is unique. `createNote` refuses an id that exists.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial `notes` root | proposed | no |
