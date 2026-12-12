# Migration proposal: create agent_tokens

**Component:** sync-server
**Kind:** additive
**Decision:** ADR-0022, decided by the agent

## Change

```sql
CREATE TABLE IF NOT EXISTS agent_tokens (
  id uuid PRIMARY KEY,
  owner_id text NOT NULL,
  name text NOT NULL,
  boards text[] NOT NULL,
  access text NOT NULL CHECK (access IN ('read', 'write')),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);

CREATE INDEX IF NOT EXISTS agent_tokens_owner_id ON agent_tokens (owner_id);
```

## Why

A token must be revocable before it expires, so `sync-server` keeps a record of each token. The table holds no token, so a copy of it grants no access.

## Destructive operations

None. The change drops, renames, and rewrites nothing.

## Rollback

Drop the table. A rollback is destructive and needs human approval.
