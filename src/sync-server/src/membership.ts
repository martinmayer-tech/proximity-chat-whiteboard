import { createHash, randomBytes } from "node:crypto";
import { MAX_NAME_LENGTH } from "board-model";
import { Unauthorised } from "./auth.ts";

/** An invite admits one person within this time (ADR-0093). */
export const INVITE_MS = 7 * 86_400_000;
export const MAX_OPEN_INVITES = 20;
export const MAX_MEMBERS = 100;
/** Stops one account from taking every guessable board name (ADR-0093). */
export const MAX_OWNED_BOARDS = 200;

export type BoardRole = "owner" | "member";
/** Why the server keeps a signed-in person off a board. */
export type BoardRefusalReason = "not-a-member" | "too-many-boards";

export interface Person {
  userId: string;
  name: string;
}

export interface BoardMember extends Person {
  role: BoardRole;
  addedAt: Date;
}

/** The token is good, but its person may not open this board. */
export class BoardRefused extends Unauthorised {
  readonly reason: BoardRefusalReason;
  constructor(reason: BoardRefusalReason) {
    super(reason);
    this.reason = reason;
  }
}

/** Keeps the owner, members, and open invites of each board, by document name (ADR-0093). `sync-server` owns the records. */
export interface MembershipStore {
  /** The person's role. A board with no recorded member takes the person as its owner, in one step. */
  open(board: string, person: Person): Promise<BoardRole | BoardRefusalReason>;
  /** The person's role, or null. Never claims the board. */
  role(board: string, userId: string): Promise<BoardRole | null>;
  /** The boards of the list that the person belongs to. Never claims one. */
  memberOf(userId: string, boards: readonly string[]): Promise<string[]>;
  /** The owner first, then the members in the order they joined. */
  list(board: string): Promise<BoardMember[]>;
  /** Removes a member and voids the board's open invites. False for the owner or a person who isn't a member. */
  remove(board: string, userId: string): Promise<boolean>;
  /** Records an invite by its hash. False when the board already holds `MAX_OPEN_INVITES`. */
  createInvite(board: string, codeHash: Buffer, expiresAt: Date): Promise<boolean>;
  cancelInvites(board: string): Promise<void>;
  /** Uses up the invite and adds the person, in one step. A person who is already a member uses none. */
  acceptInvite(board: string, codeHash: Buffer, person: Person): Promise<BoardRole | "invite-invalid" | "board-full">;
}

export function newInviteCode(): string {
  return randomBytes(32).toString("base64url");
}

/** The store keeps this hash, so a copy of the table admits nobody. A code is random, so it needs no salt. */
export function hashInvite(code: string): Buffer {
  return createHash("sha256").update(code).digest();
}

// Visible text only, as for presence names, so a name can't reorder or hide its letters (ADR-0091).
const HIDDEN_CHARACTERS = /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/gu;

/** The name that the member list shows for an account. */
export function memberName(name: string): string {
  return name.replace(HIDDEN_CHARACTERS, "").slice(0, MAX_NAME_LENGTH).replace(/[\uD800-\uDBFF]$/, "");
}

/** Keeps membership in memory, for a server without PostgreSQL. A restart drops it with the boards. */
export function createMemoryMembership(): MembershipStore {
  const boards = new Map<string, Map<string, BoardMember>>();
  const invites = new Map<string, Map<string, Date>>();
  const membersOf = (board: string) => boards.get(board) ?? new Map<string, BoardMember>();
  const roleOf = (board: string, userId: string) => membersOf(board).get(userId)?.role ?? null;
  const add = (board: string, person: Person, role: BoardRole) => {
    const members = membersOf(board);
    members.set(person.userId, { userId: person.userId, name: memberName(person.name), role, addedAt: new Date() });
    boards.set(board, members);
  };
  const openInvites = (board: string) => {
    const open = new Map([...(invites.get(board) ?? [])].filter(([, expiresAt]) => expiresAt > new Date()));
    invites.set(board, open);
    return open;
  };
  // No method awaits, so parallel calls can't interleave.
  return {
    open(board, person) {
      const role = roleOf(board, person.userId);
      if (role) return Promise.resolve(role);
      if (membersOf(board).size > 0) return Promise.resolve("not-a-member");
      const owned = [...boards.values()].filter((members) => members.get(person.userId)?.role === "owner").length;
      if (owned >= MAX_OWNED_BOARDS) return Promise.resolve("too-many-boards");
      add(board, person, "owner");
      return Promise.resolve("owner");
    },
    role: (board, userId) => Promise.resolve(roleOf(board, userId)),
    memberOf: (userId, names) => Promise.resolve(names.filter((board) => roleOf(board, userId) !== null)),
    list: (board) => Promise.resolve([...membersOf(board).values()].map((member) => ({ ...member }))),
    remove(board, userId) {
      if (roleOf(board, userId) !== "member") return Promise.resolve(false);
      membersOf(board).delete(userId);
      invites.delete(board);
      return Promise.resolve(true);
    },
    createInvite(board, codeHash, expiresAt) {
      const open = openInvites(board);
      if (open.size >= MAX_OPEN_INVITES) return Promise.resolve(false);
      open.set(codeHash.toString("hex"), expiresAt);
      return Promise.resolve(true);
    },
    cancelInvites(board) {
      invites.delete(board);
      return Promise.resolve();
    },
    acceptInvite(board, codeHash, person) {
      const role = roleOf(board, person.userId);
      if (role) return Promise.resolve(role);
      const open = openInvites(board);
      const key = codeHash.toString("hex");
      if (!open.has(key)) return Promise.resolve("invite-invalid");
      if (membersOf(board).size >= MAX_MEMBERS) return Promise.resolve("board-full");
      open.delete(key);
      add(board, person, "member");
      return Promise.resolve("member");
    },
  };
}
