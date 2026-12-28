import { useEffect, useState } from "react";
import type { MemberClient } from "./board-members.ts";
import { joinFailure, RefusedPage } from "./RefusedPage.tsx";

/** Takes the invite code out of the address and keeps the board, with no `hashchange` event. */
function dropInvite(): void {
  history.replaceState(null, "", location.href.replace(/\?invite=.*$/, ""));
}

interface JoinBoardProps {
  client: Pick<MemberClient, "join">;
  invite: string;
  onJoined: () => void;
  onNewBoard: () => void;
}

/** Joins the board of an invite link before it opens. The code leaves the address once the server answers. */
export function JoinBoard({ client, invite, onJoined, onNewBoard }: JoinBoardProps) {
  const [reason, setReason] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    client.join(invite).then(
      () => {
        if (!active) return;
        dropInvite();
        onJoined();
      },
      (error: unknown) => {
        if (!active) return;
        const failure = joinFailure(error);
        // An unanswered invite stays in the address, so a reload tries it again.
        if (failure !== "offline") dropInvite();
        setReason(failure);
      },
    );
    return () => {
      active = false;
    };
  }, [client, invite, onJoined]);
  return reason === null ? null : <RefusedPage reason={reason} onNewBoard={onNewBoard} />;
}
