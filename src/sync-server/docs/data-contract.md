---
title: "Data Contract: sync-server"
summary: "Defines the precise schema and relationships of data owned by this component."
status: "active"
version: "0.5.0"
---
# Data Contract - sync-server

**Component:** sync-server
**Feature:** 0000002-board-persistence
**Owner:** sync-server
**Schema Version:** 0.5.0

> This is the authoritative schema definition for this component's data. `board-model` defines the shape in code.

## Tables

Each board is one Yjs document. PostgreSQL stores its encoded state in `board_documents` (ADR-0005).

### Table `board_documents`

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| name | text | no | none | primary key, a board name `board:{id}` |
| state | bytea | no | none | a Yjs update that holds the whole board |
| updated_at | timestamptz | no | `now()` | set on each store |

**Indexes:**
- Primary key on `name`.

### Table `board_history_archive`

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | bigserial | no | sequence | primary key |
| name | text | no | none | a board name `board:{id}` |
| state | bytea | no | none | the stored state that a history reset replaced |
| archived_at | timestamptz | no | `now()` | set on insert |

**Indexes:**
- Primary key on `id`.
- `board_history_archive_name` on `(name, archived_at)`.

A history reset writes the archive row and the new `board_documents` state in one transaction (ADR-0077, ADR-0078). An operator restores a board by copying an archived state back by SQL. The same transaction trims the board's rows (ADR-0095). It keeps the 3 newest rows, and the last row of each of the 7 latest UTC days with a reset. A board holds at most 9 rows of up to 4 MiB.

### Table `schema_migrations`

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | text | no | none | primary key, a four-digit migration id |
| applied_at | timestamptz | no | `now()` | none |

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

### Table `agent_tokens`

One record per agent token (ADR-0022). The table never holds a token.

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | uuid | no | none | primary key, the token's `jti` |
| owner_id | text | no | none | the Keycloak subject of the person who issued it |
| name | text | no | none | 1 to 64 printable characters |
| boards | text[] | no | none | 1 to 20 unique ids matching `^[a-z0-9-]{1,64}$` |
| access | text | no | none | `read` or `write` |
| created_at | timestamptz | no | `now()` | none |
| expires_at | timestamptz | no | none | at most 90 days after `created_at` |
| revoked_at | timestamptz | yes | none | set once by a revoke |

**Indexes:**
- Primary key on `id`.
- `agent_tokens_owner_id` on `owner_id`.

### Table `board_members`

One row per person on a board (ADR-0093).

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| board | text | no | none | a board name `board:{id}`, primary key with `user_id` |
| user_id | text | no | none | the Keycloak subject of the person |
| name | text | no | none | the person's name when they joined |
| role | text | no | none | `owner` or `member` |
| added_at | timestamptz | no | `now()` | none |

**Indexes:**
- Primary key on `(board, user_id)`.
- `board_members_one_owner`, unique on `board` where the role is `owner`.
- `board_members_owned` on `user_id` where the role is `owner`.

### Table `board_invites`

One row per open invite. The table never holds an invite code.

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| code_hash | bytea | no | none | primary key, the SHA-256 hash of the code |
| board | text | no | none | a board name `board:{id}` |
| expires_at | timestamptz | no | none | 7 days after the owner creates it |

**Indexes:**
- Primary key on `code_hash`.
- `board_invites_board` on `board`.

## Invariants

- Only `board-model` functions write the `notes` root.
- A reader skips a note that breaks a constraint.
- A reader cuts merged text to 2,000 characters.
- A note id is unique. `createNote` refuses an id that exists.
- Only `sync-server` writes `board_documents`, through the Hocuspocus database extension.
- A store replaces the whole state of one board. It waits at most 10 s after an edit.
- Only the token routes write `agent_tokens`. A revoke sets `revoked_at` once and never clears it.
- A board has one owner at most. The first signed-in person to open a board with no member becomes its owner.
- An account owns at most 200 boards. A board holds at most 100 members and 20 open invites.
- An invite admits one person, then the server deletes it. A removal deletes every open invite of the board.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial `notes` root | applied | no |
| M-002 | 0.2.0 | Create `board_documents` and `schema_migrations` (migration `0001`) | applied | no |
| M-003 | 0.3.0 | Create `agent_tokens` (migration `0002`) | applied | no |
| M-004 | 0.4.0 | Create `board_history_archive` (migration `0003`) | applied | no |
| M-005 | 0.5.0 | Create `board_members` and `board_invites` (migration `0004`) | applied | no |
