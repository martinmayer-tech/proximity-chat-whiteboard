import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { apiBaseFrom, createTokenClient, TokenApiError, type AgentTokenRecord } from "./agent-tokens.ts";
import { boardIdOf } from "./board-name.ts";
import { syncUrlFrom } from "./settings.ts";

/** The sentence the panel shows for each server refusal. */
const REFUSALS: Record<string, string> = {
  "invalid-request": "Check the name and boards. Boards use lowercase letters, digits, and hyphens.",
  "too-many-tokens": "You have 50 live tokens. Revoke one first.",
  "not-a-member": "You can issue a token only for boards you belong to. Open a new board once first.",
  "agent-tokens-off": "Agent tokens are off on this server.",
  "auth-unavailable": "The sign-in check is unavailable. Try again soon.",
  unauthorised: "Your sign-in has expired. Sign in again.",
};

/** The sentence for a failed call, from a table of server codes. */
export function refusalText(error: unknown, refusals = REFUSALS): string {
  if (error instanceof TokenApiError) return refusals[error.code] ?? `The server refused the request (${error.code}).`;
  return "The server can't be reached.";
}

function live(record: AgentTokenRecord): boolean {
  return record.revokedAt === null && Date.parse(record.expiresAt) > Date.now();
}

/** Lists, issues, and revokes the person's agent tokens (ADR-0061). A new token shows once and lives in memory only. */
export function TokenPanel({ accessToken, boardName }: { accessToken: () => Promise<string>; boardName: string }) {
  const client = useMemo(
    () => createTokenClient(apiBaseFrom(syncUrlFrom(import.meta.env.VITE_SYNC_URL, location.hostname)), accessToken),
    [accessToken],
  );
  const [records, setRecords] = useState<AgentTokenRecord[]>([]);
  const [issued, setIssued] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [boards, setBoards] = useState(() => boardIdOf(boardName));
  const [access, setAccess] = useState<"read" | "write">("read");
  const [days, setDays] = useState(30);

  // Only the newest list request may write, so a slow older one changes nothing (ADR-0092).
  const newest = useRef(0);
  const refresh = useCallback(() => {
    const request = ++newest.current;
    client.list().then(
      (list) => {
        if (request === newest.current) setRecords(list);
      },
      (e: unknown) => {
        if (request === newest.current) setError(refusalText(e));
      },
    );
  }, [client]);
  useEffect(refresh, [refresh]);

  const issue = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const list = boards.split(",").map((b) => b.trim()).filter(Boolean);
    client.issue({ name: name.trim(), boards: list, access, expiresInDays: days }).then(
      (made) => {
        setIssued(made.token);
        setName("");
        refresh();
      },
      (e: unknown) => setError(refusalText(e)),
    );
  };

  const revoke = (id: string) => {
    setError(null);
    client.revoke(id).then(refresh, (e: unknown) => setError(refusalText(e)));
  };

  return (
    <section className="token-panel" data-testid="token-panel" aria-label="Agent tokens">
      <h2>Agent tokens</h2>
      {error && (
        <p className="token-error" role="alert">
          {error}
        </p>
      )}
      {issued && (
        <div className="token-issued" data-testid="token-issued">
          <p>Copy this token now. It won't show again.</p>
          <code>{issued}</code>
          <button type="button" onClick={() => void navigator.clipboard?.writeText(issued)}>
            Copy
          </button>
          <button type="button" onClick={() => setIssued(null)}>
            Done
          </button>
        </div>
      )}
      <form onSubmit={issue}>
        <label>
          Name <input value={name} onChange={(e) => setName(e.target.value)} maxLength={64} required />
        </label>
        <label>
          Boards <input value={boards} onChange={(e) => setBoards(e.target.value)} required />
        </label>
        <label>
          Access{" "}
          <select value={access} onChange={(e) => setAccess(e.target.value === "write" ? "write" : "read")}>
            <option value="read">read</option>
            <option value="write">write</option>
          </select>
        </label>
        <label>
          Days <input type="number" min={1} max={90} value={days} onChange={(e) => setDays(Number(e.target.value))} />
        </label>
        <button type="submit">Issue</button>
      </form>
      <ul>
        {records.filter(live).map((record) => (
          <li key={record.id}>
            {record.name} ({record.access}, {record.boards.join(", ")}) until {record.expiresAt.slice(0, 10)}{" "}
            <button type="button" onClick={() => revoke(record.id)}>
              Revoke
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
