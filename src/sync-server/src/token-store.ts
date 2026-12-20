import type { AgentTokenRecord } from "./agent-tokens.ts";

/** Keeps one record per agent token (ADR-0022). `sync-server` owns the records. */
export interface AgentTokenStore {
  create(record: AgentTokenRecord): Promise<void>;
  /** Creates the record only while its owner holds fewer than `max` live records, in one step. */
  createUnderCap(record: AgentTokenRecord, max: number): Promise<boolean>;
  /** The owner's records, newest first. */
  list(ownerId: string): Promise<AgentTokenRecord[]>;
  get(id: string): Promise<AgentTokenRecord | null>;
  /** Sets `revokedAt` on the owner's live record. False if the record is missing, someone else's, or revoked. */
  revoke(ownerId: string, id: string, now?: Date): Promise<boolean>;
  /** Records that are neither revoked nor expired. */
  countLive(ownerId: string, now?: Date): Promise<number>;
}

/** Keeps records in memory, for a server without PostgreSQL. A restart drops them, so their tokens stop working. */
export function createMemoryTokenStore(): AgentTokenStore {
  const records = new Map<string, AgentTokenRecord>();
  const copy = (record: AgentTokenRecord): AgentTokenRecord => ({ ...record, boards: [...record.boards] });
  const liveCount = (ownerId: string, now: Date): number =>
    [...records.values()].filter((record) => record.ownerId === ownerId && !record.revokedAt && record.expiresAt > now).length;
  return {
    create(record) {
      records.set(record.id, copy(record));
      return Promise.resolve();
    },
    createUnderCap(record, max) {
      // No await between the count and the write, so parallel calls can't both pass.
      if (liveCount(record.ownerId, record.createdAt) >= max) return Promise.resolve(false);
      records.set(record.id, copy(record));
      return Promise.resolve(true);
    },
    list(ownerId) {
      return Promise.resolve(
        [...records.values()]
          .filter((record) => record.ownerId === ownerId)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .map(copy),
      );
    },
    get(id) {
      const record = records.get(id);
      return Promise.resolve(record ? copy(record) : null);
    },
    revoke(ownerId, id, now = new Date()) {
      const record = records.get(id);
      if (!record || record.ownerId !== ownerId || record.revokedAt) return Promise.resolve(false);
      record.revokedAt = now;
      return Promise.resolve(true);
    },
    countLive(ownerId, now = new Date()) {
      return Promise.resolve(liveCount(ownerId, now));
    },
  };
}
