# Migration proposal: create board_members and board_invites

**Component:** sync-server
**Kind:** additive
**Decision:** ADR-0093, decided by the agent

## Change

```sql
CREATE TABLE IF NOT EXISTS board_members (
  board text NOT NULL,
  user_id text NOT NULL,
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('owner', 'member')),
  added_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (board, user_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS board_members_one_owner ON board_members (board) WHERE role = 'owner';
CREATE INDEX IF NOT EXISTS board_members_owned ON board_members (user_id) WHERE role = 'owner';

CREATE TABLE IF NOT EXISTS board_invites (
  code_hash bytea PRIMARY KEY,
  board text NOT NULL,
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS board_invites_board ON board_invites (board);
```

## Why

The server must know who may open a board. The index on the owner role lets two people race to claim a board, and only one wins. The invite table holds a hash, so a copy of it admits nobody.

## Destructive operations

None. The change drops, renames, and rewrites nothing.

## Rollback

Drop both tables. A rollback is destructive and needs human approval. Every board then opens to every account again, with a server older than 0.76.0.
