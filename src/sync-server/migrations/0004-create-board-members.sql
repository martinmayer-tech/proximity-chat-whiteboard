-- Migration 0004: the owner, members, and open invites of each board, never an invite code (ADR-0093).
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
