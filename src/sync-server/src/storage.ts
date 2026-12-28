import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";
import type { Logger } from "pino";
import type { AgentAccess, AgentTokenRecord } from "./agent-tokens.ts";
import { MAX_MEMBERS, MAX_OPEN_INVITES, MAX_OWNED_BOARDS, memberName, type BoardRole, type MembershipStore } from "./membership.ts";
import { listenForRevocations, REVOCATION_CHANNEL, type RevocationHandlers } from "./revocations.ts";
import type { AgentTokenStore } from "./token-store.ts";

const MIGRATIONS_DIR = fileURLToPath(new URL("../migrations/", import.meta.url));
const MIGRATION_FILE = /^(\d{4})-[a-z0-9-]+\.sql$/;
// Any fixed key works. It must stay the same across releases.
const MIGRATION_LOCK_KEY = 7_340_021;

/** The PostgreSQL store for board state, board members, and agent token records. `sync-server` owns every table. */
export interface BoardStore {
  fetch(name: string): Promise<Uint8Array | null>;
  store(name: string, state: Uint8Array): Promise<void>;
  /** Archives `oldState` and stores `newState` in one transaction (ADR-0078). Optional for stores that predate resets. */
  reset?(name: string, oldState: Uint8Array, newState: Uint8Array): Promise<void>;
  agentTokens: AgentTokenStore;
  /** Who may open each board (ADR-0093). */
  members: MembershipStore;
  /** Reports revokes and removals of every server on this database (ADR-0099). The result stops it. */
  listen?(handlers: RevocationHandlers): Promise<() => Promise<void>>;
  close(): Promise<void>;
}

interface TokenRow {
  id: string;
  owner_id: string;
  name: string;
  boards: string[];
  access: AgentAccess;
  created_at: Date;
  expires_at: Date;
  revoked_at: Date | null;
}

const TOKEN_COLUMNS = "id, owner_id, name, boards, access, created_at, expires_at, revoked_at";

function tokenRecord(row: TokenRow): AgentTokenRecord {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    boards: row.boards,
    access: row.access,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
  };
}

function postgresTokenStore(pool: pg.Pool): AgentTokenStore {
  return {
    async create(record) {
      await pool.query(
        `INSERT INTO agent_tokens (${TOKEN_COLUMNS}) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [record.id, record.ownerId, record.name, record.boards, record.access, record.createdAt, record.expiresAt, record.revokedAt],
      );
    },
    async createUnderCap(record, max) {
      // The owner lock lasts until the transaction ends, so parallel issues count one at a time.
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [record.ownerId]);
        const live = await client.query<{ count: string }>(
          "SELECT count(*) FROM agent_tokens WHERE owner_id = $1 AND revoked_at IS NULL AND expires_at > $2",
          [record.ownerId, record.createdAt],
        );
        if (Number(live.rows[0]?.count ?? 0) >= max) {
          await client.query("ROLLBACK");
          return false;
        }
        await client.query(
          `INSERT INTO agent_tokens (${TOKEN_COLUMNS}) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [record.id, record.ownerId, record.name, record.boards, record.access, record.createdAt, record.expiresAt, record.revokedAt],
        );
        await client.query("COMMIT");
        return true;
      } catch (err) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw err;
      } finally {
        client.release();
      }
    },
    async list(ownerId) {
      const result = await pool.query<TokenRow>(
        `SELECT ${TOKEN_COLUMNS} FROM agent_tokens WHERE owner_id = $1 ORDER BY created_at DESC`,
        [ownerId],
      );
      return result.rows.map(tokenRecord);
    },
    async get(id) {
      const result = await pool.query<TokenRow>(`SELECT ${TOKEN_COLUMNS} FROM agent_tokens WHERE id = $1`, [id]);
      const row = result.rows[0];
      return row ? tokenRecord(row) : null;
    },
    async revoke(ownerId, id, now = new Date()) {
      // One statement, so the notice goes out exactly when the revoke commits (ADR-0099).
      const result = await pool.query(
        `WITH revoked AS (
           UPDATE agent_tokens SET revoked_at = $3 WHERE id = $1 AND owner_id = $2 AND revoked_at IS NULL RETURNING id
         ) SELECT pg_notify($4, json_build_object('tokenId', id)::text) FROM revoked`,
        [id, ownerId, now, REVOCATION_CHANNEL],
      );
      return result.rowCount === 1;
    },
    async countLive(ownerId, now = new Date()) {
      const result = await pool.query<{ count: string }>(
        "SELECT count(*) FROM agent_tokens WHERE owner_id = $1 AND revoked_at IS NULL AND expires_at > $2",
        [ownerId, now],
      );
      return Number(result.rows[0]?.count ?? 0);
    },
  };
}

/** Runs `work` in one transaction. A false result or an error rolls it back. */
async function transact<T>(pool: pg.Pool, work: (client: pg.PoolClient) => Promise<{ commit: boolean; result: T }>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { commit, result } = await work(client);
    await client.query(commit ? "COMMIT" : "ROLLBACK");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

/** Waits for other changes under the same key, a board name or an account. The lock lasts until the transaction ends. */
async function lockKey(client: pg.PoolClient, key: string): Promise<void> {
  await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [key]);
}

function postgresMembership(pool: pg.Pool): MembershipStore {
  const roleSql = "SELECT role FROM board_members WHERE board = $1 AND user_id = $2";
  const role = async (board: string, userId: string): Promise<BoardRole | null> => {
    const result = await pool.query<{ role: BoardRole }>(roleSql, [board, userId]);
    return result.rows[0]?.role ?? null;
  };
  return {
    role,
    async open(board, person) {
      const known = await role(board, person.userId);
      if (known) return known;
      // The unique owner index lets one of two parallel claims in, and the other inserts nothing.
      const claimed = await transact(pool, async (client) => {
        // The account lock makes parallel claims of one person count one at a time.
        await lockKey(client, person.userId);
        const inserted = await client.query(
          `INSERT INTO board_members (board, user_id, name, role)
           SELECT $1, $2, $3, 'owner'
           WHERE NOT EXISTS (SELECT 1 FROM board_members WHERE board = $1)
             AND (SELECT count(*) FROM board_members WHERE user_id = $2 AND role = 'owner') < $4
           ON CONFLICT DO NOTHING`,
          [board, person.userId, memberName(person.name), MAX_OWNED_BOARDS],
        );
        return { commit: true, result: inserted.rowCount === 1 };
      });
      if (claimed) return "owner";
      // Another tab of the same person may have claimed the board meanwhile.
      const first = await pool.query<{ user_id: string; role: BoardRole }>(
        "SELECT user_id, role FROM board_members WHERE board = $1 ORDER BY (user_id = $2) DESC LIMIT 1",
        [board, person.userId],
      );
      const row = first.rows[0];
      if (!row) return "too-many-boards";
      return row.user_id === person.userId ? row.role : "not-a-member";
    },
    async memberOf(userId, boards) {
      const result = await pool.query<{ board: string }>("SELECT board FROM board_members WHERE user_id = $1 AND board = ANY($2)", [
        userId,
        boards,
      ]);
      return result.rows.map((row) => row.board);
    },
    async list(board) {
      const result = await pool.query<{ user_id: string; name: string; role: BoardRole; added_at: Date }>(
        "SELECT user_id, name, role, added_at FROM board_members WHERE board = $1 ORDER BY (role = 'owner') DESC, added_at, user_id",
        [board],
      );
      return result.rows.map((row) => ({ userId: row.user_id, name: row.name, role: row.role, addedAt: row.added_at }));
    },
    remove(board, userId) {
      return transact(pool, async (client) => {
        await lockKey(client, board);
        const removed = await client.query("DELETE FROM board_members WHERE board = $1 AND user_id = $2 AND role = 'member'", [board, userId]);
        if (removed.rowCount !== 1) return { commit: false, result: false };
        await client.query("DELETE FROM board_invites WHERE board = $1", [board]);
        // PostgreSQL sends the notice at the commit (ADR-0099).
        await client.query("SELECT pg_notify($1, $2)", [REVOCATION_CHANNEL, JSON.stringify({ board, userId })]);
        return { commit: true, result: true };
      });
    },
    createInvite(board, codeHash, expiresAt) {
      return transact(pool, async (client) => {
        await lockKey(client, board);
        await client.query("DELETE FROM board_invites WHERE board = $1 AND expires_at <= $2", [board, new Date()]);
        const open = await client.query<{ count: string }>("SELECT count(*) FROM board_invites WHERE board = $1", [board]);
        if (Number(open.rows[0]?.count) >= MAX_OPEN_INVITES) return { commit: false, result: false };
        await client.query("INSERT INTO board_invites (code_hash, board, expires_at) VALUES ($1, $2, $3)", [codeHash, board, expiresAt]);
        return { commit: true, result: true };
      });
    },
    async cancelInvites(board) {
      await pool.query("DELETE FROM board_invites WHERE board = $1", [board]);
    },
    acceptInvite(board, codeHash, person) {
      return transact<BoardRole | "invite-invalid" | "board-full">(pool, async (client) => {
        await lockKey(client, board);
        const known = await client.query<{ role: BoardRole }>(roleSql, [board, person.userId]);
        if (known.rows[0]) return { commit: false, result: known.rows[0].role };
        const used = await client.query("DELETE FROM board_invites WHERE code_hash = $1 AND board = $2 AND expires_at > $3", [
          codeHash,
          board,
          new Date(),
        ]);
        if (used.rowCount !== 1) return { commit: false, result: "invite-invalid" };
        const members = await client.query<{ count: string }>("SELECT count(*) FROM board_members WHERE board = $1", [board]);
        // The rollback keeps the invite open, so a full board doesn't spend it.
        if (Number(members.rows[0]?.count) >= MAX_MEMBERS) return { commit: false, result: "board-full" };
        await client.query("INSERT INTO board_members (board, user_id, name, role) VALUES ($1, $2, $3, 'member')", [
          board,
          person.userId,
          memberName(person.name),
        ]);
        return { commit: true, result: "member" };
      });
    },
  };
}

async function migrate(pool: pg.Pool, logger: Logger): Promise<void> {
  const files = (await readdir(MIGRATIONS_DIR)).filter((file) => MIGRATION_FILE.test(file)).sort();
  const client = await pool.connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [MIGRATION_LOCK_KEY]);
    await client.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    const done = new Set((await client.query<{ id: string }>("SELECT id FROM schema_migrations")).rows.map((row) => row.id));
    for (const file of files) {
      const id = file.slice(0, 4);
      if (done.has(id)) continue;
      const sql = await readFile(`${MIGRATIONS_DIR}${file}`, "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (id) VALUES ($1)", [id]);
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      }
      logger.info({ migration: id }, "migrated");
    }
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [MIGRATION_LOCK_KEY]).catch(() => undefined);
    client.release();
  }
}

/** Pool limits. A stalled database fails calls within seconds instead of queueing them (ADR-0083). */
export const POOL_SETTINGS = { max: 5, connectionTimeoutMillis: 5000, query_timeout: 10_000, statement_timeout: 10_000 } as const;

// Keeps the 3 newest archived states of a board, and the last state of each of its 7 latest reset days in UTC.
// A member can force resets, so newest-only would let them push out every good state (ADR-0095).
const TRIM_ARCHIVE_SQL = `DELETE FROM board_history_archive WHERE name = $1 AND id NOT IN (
    SELECT id FROM (
      SELECT id,
        row_number() OVER (ORDER BY archived_at DESC, id DESC) AS place,
        row_number() OVER (PARTITION BY day ORDER BY archived_at DESC, id DESC) AS place_in_day,
        dense_rank() OVER (ORDER BY day DESC) AS day_place
      FROM (SELECT id, archived_at, (archived_at AT TIME ZONE 'UTC')::date AS day FROM board_history_archive WHERE name = $1) AS dated
    ) AS ranked
    WHERE place <= 3 OR (place_in_day = 1 AND day_place <= 7)
  )`;

/** Connects, applies pending migrations, and returns the store. Rejects if PostgreSQL is unreachable. */
export async function openBoardStore(connectionString: string, logger: Logger): Promise<BoardStore> {
  const pool = new pg.Pool({ connectionString, ...POOL_SETTINGS });
  pool.on("error", (err) => logger.error({ err }, "database pool error"));
  try {
    await migrate(pool, logger);
  } catch (err) {
    await pool.end();
    throw err;
  }
  const storeSql = `INSERT INTO board_documents (name, state, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (name) DO UPDATE SET state = EXCLUDED.state, updated_at = now()`;
  return {
    async fetch(name) {
      const result = await pool.query<{ state: Buffer }>("SELECT state FROM board_documents WHERE name = $1", [name]);
      const row = result.rows[0];
      return row ? new Uint8Array(row.state) : null;
    },
    async store(name, state) {
      await pool.query(storeSql, [name, Buffer.from(state)]);
    },
    async reset(name, oldState, newState) {
      // The archive and the new state commit together, or neither does.
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("INSERT INTO board_history_archive (name, state) VALUES ($1, $2)", [name, Buffer.from(oldState)]);
        await client.query(TRIM_ARCHIVE_SQL, [name]);
        await client.query(storeSql, [name, Buffer.from(newState)]);
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw err;
      } finally {
        client.release();
      }
    },
    agentTokens: postgresTokenStore(pool),
    members: postgresMembership(pool),
    listen(handlers) {
      // A connection of its own. The pool hands its connections to other work.
      const { connectionTimeoutMillis, query_timeout } = POOL_SETTINGS;
      const createClient = () => new pg.Client({ connectionString, connectionTimeoutMillis, query_timeout, keepAlive: true });
      return listenForRevocations({ createClient, handlers, logger });
    },
    async close() {
      await pool.end();
    },
  };
}
