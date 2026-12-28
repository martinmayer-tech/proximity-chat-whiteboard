import { TokenApiError } from "./agent-tokens.ts";

/** Fixed sentences per reason. The page never shows text from the server. */
const REASONS: Record<string, string> = {
  "not-a-member": "You are not a member of this board. Ask its owner for an invite link.",
  "too-many-boards": "You own 200 boards, which is the limit. Open one of your boards, or ask for an invite link.",
  "invite-invalid": "This invite link was used, cancelled, or is out of date. Ask the owner for a new one.",
  "board-full": "This board has 100 members, which is the limit. Ask its owner to make room, then for a new invite link.",
  offline: "The page can't check your invite right now. Reload the page to try again.",
};

/** True when a refusal keeps the person off the board itself, so the page shows no board (ADR-0093). */
export function keepsOff(reason: string | null): reason is string {
  return reason === "not-a-member" || reason === "too-many-boards";
}

/** The reason to show for a failed join. Anything but a refusal of the invite counts as `offline`. */
export function joinFailure(error: unknown): string {
  const code = error instanceof TokenApiError ? error.code : "";
  return code === "invite-invalid" || code === "board-full" ? code : "offline";
}

/** Tells a person why they can't open a board, and what to do next. */
export function RefusedPage({ reason, onNewBoard }: { reason: string; onNewBoard: () => void }) {
  return (
    <div className="signed-out" data-testid="refused-page" role="alert">
      <h1>This board is closed to you</h1>
      <p>{REASONS[reason] ?? "You can't open this board."}</p>
      {reason !== "too-many-boards" && (
        <button type="button" data-testid="new-board" onClick={onNewBoard}>
          Start a new board
        </button>
      )}
    </div>
  );
}
