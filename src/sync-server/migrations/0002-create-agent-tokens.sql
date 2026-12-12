-- Migration 0002: one record per agent token, never the token itself (ADR-0022).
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
