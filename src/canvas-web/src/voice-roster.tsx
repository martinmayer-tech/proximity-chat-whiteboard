import { readPresence } from "board-model";
import type { VoicePerson } from "./board-voice.ts";

export interface RosterEntry extends VoicePerson {
  onBoard: boolean;
}

/** Joins the people in voice to their cursors by user id, since the two connections share no other id (ADR-0103). */
export function voiceRoster(people: readonly VoicePerson[], states: Iterable<[number, unknown]>): RosterEntry[] {
  const onBoard = new Set<string>();
  for (const [, state] of states) {
    const presence = readPresence(state);
    if (presence?.cursor) onBoard.add(presence.user.id);
  }
  return people.map((person) => ({ ...person, onBoard: onBoard.has(person.userId) }));
}

/** Lists the other people in voice, so nobody listens unseen (ADR-0091). React escapes each name. */
export function VoiceRoster({ entries }: { entries: readonly RosterEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <ul className="voice-roster" data-testid="voice-roster" aria-label="People in voice">
      {entries.map((entry) => {
        const marks = [entry.muted ? "muted" : null, entry.onBoard ? null : "off board"].filter((mark) => mark !== null);
        return <li key={entry.userId}>{marks.length > 0 ? `${entry.name} (${marks.join(", ")})` : entry.name}</li>;
      })}
    </ul>
  );
}
