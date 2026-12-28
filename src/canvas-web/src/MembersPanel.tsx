import { useCallback, useEffect, useRef, useState } from "react";
import type { BoardMember, BoardRole, MemberClient } from "./board-members.ts";
import { inviteLink } from "./board-name.ts";
import { refusalText } from "./TokenPanel.tsx";

/** The sentence the panel shows for each server refusal. */
const REFUSALS: Record<string, string> = {
  "not-a-member": "You are not a member of this board.",
  "not-owner": "Only the owner can do this.",
  "too-many-invites": "This board has 20 open invites. Cancel them first.",
  "not-found": "This person is no longer a member.",
  "auth-unavailable": "The membership check is unavailable. Try again soon.",
  unauthorised: "Your sign-in has expired. Sign in again.",
};

/** Lists the members. The owner also gets a Remove button for each other person. React escapes each name. */
export function MemberList({ role, members, onRemove }: { role: BoardRole; members: BoardMember[]; onRemove: (userId: string) => void }) {
  return (
    <ul>
      {members.map((member) => (
        <li key={member.userId}>
          {member.name || member.userId}
          {member.role === "owner" && " (owner)"}{" "}
          {role === "owner" && member.role !== "owner" && (
            <button type="button" onClick={() => onRemove(member.userId)}>
              Remove
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Shows who can open the board. The owner invites and removes people here (ADR-0093). */
export function MembersPanel({ client, boardName }: { client: MemberClient; boardName: string }) {
  const [board, setBoard] = useState<{ role: BoardRole; members: BoardMember[] } | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Only the newest list request may write, so a slow older one changes nothing (ADR-0092).
  const newest = useRef(0);
  const refresh = useCallback(() => {
    const request = ++newest.current;
    client.list().then(
      (list) => {
        if (request === newest.current) setBoard(list);
      },
      (e: unknown) => {
        if (request === newest.current) setError(refusalText(e, REFUSALS));
      },
    );
  }, [client]);
  useEffect(refresh, [refresh]);

  const run = (work: Promise<void>) => {
    setError(null);
    work.then(refresh, (e: unknown) => setError(refusalText(e, REFUSALS)));
  };
  // A cancel or a removal voids every open invite, so the shown link goes too.
  const cancel = () => run(client.cancelInvites().then(() => setLink(null)));
  const remove = (userId: string) => run(client.remove(userId).then(() => setLink(null)));
  const invite = () => run(client.invite().then((code) => setLink(inviteLink(location.href, boardName, code))));

  return (
    <section className="token-panel" data-testid="members-panel" aria-label="Members">
      <h2>Members</h2>
      {error && (
        <p className="token-error" role="alert">
          {error}
        </p>
      )}
      {board && <MemberList role={board.role} members={board.members} onRemove={remove} />}
      {board?.role === "owner" && (
        <>
          <button type="button" onClick={invite}>
            Create invite link
          </button>{" "}
          <button type="button" onClick={cancel}>
            Cancel open invites
          </button>
          <p>Removing a person also cancels every open invite.</p>
        </>
      )}
      {link && (
        <div data-testid="invite-link">
          <p>Send this link to one person. It works once, for 7 days, and won't show again.</p>
          <code>{link}</code>
          <button type="button" onClick={() => void navigator.clipboard?.writeText(link)}>
            Copy
          </button>
        </div>
      )}
    </section>
  );
}
