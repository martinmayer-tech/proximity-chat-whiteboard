import type { RosterEntry } from "./voice.ts";

/** Lists the other people in voice, so nobody listens unseen (ADR-0091). React escapes each name. */
export function VoiceRoster({ entries }: { entries: RosterEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <ul className="voice-roster" data-testid="voice-roster" aria-label="People in voice">
      {entries.map((entry) => {
        const marks = [entry.muted ? "muted" : null, entry.onBoard ? null : "off board"].filter((mark) => mark !== null);
        return <li key={entry.clientId}>{marks.length > 0 ? `${entry.name} (${marks.join(", ")})` : entry.name}</li>;
      })}
    </ul>
  );
}
