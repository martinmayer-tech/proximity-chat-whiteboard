import { useRef, useSyncExternalStore } from "react";
import type { BoardVoice, VoiceView } from "./board-voice.ts";
import type { Sync } from "./sync.ts";
import { VoiceRoster, voiceRoster, type RosterEntry } from "./voice-roster.tsx";

type Awareness = Sync["provider"]["awareness"];

/** The people in voice, with their marks. The array stays the same until an entry changes, as React needs (ADR-0091). */
function useVoiceRoster(awareness: Awareness, people: VoiceView["people"]): RosterEntry[] {
  const cache = useRef<{ key: string; entries: RosterEntry[] }>({ key: "[]", entries: [] });
  return useSyncExternalStore(
    (onChange) => {
      awareness?.on("change", onChange);
      return () => awareness?.off("change", onChange);
    },
    () => {
      const entries = voiceRoster(people, awareness?.getStates() ?? []);
      const key = JSON.stringify(entries);
      if (key !== cache.current.key) cache.current = { key, entries };
      return cache.current.entries;
    },
  );
}

interface VoiceControlsProps {
  view: VoiceView;
  roster: readonly RosterEntry[];
  calls: Pick<BoardVoice, "join" | "leave" | "setMuted">;
}

/** Join, mute, and leave buttons, the state of voice in words, and who else is in voice. */
export function VoiceControls({ view: { status, muted, offered, ready, away, notice }, roster, calls }: VoiceControlsProps) {
  const inVoice = status === "on" || status === "reconnecting";
  return (
    <div className="voice-bar">
      {inVoice && (
        <>
          <button type="button" data-testid="voice-mute" aria-pressed={muted} onClick={() => calls.setMuted(!muted)}>
            {muted ? "Unmute" : "Mute"}
          </button>
          <button type="button" data-testid="voice-leave" onClick={() => calls.leave()}>
            Leave voice
          </button>
        </>
      )}
      {!inVoice && offered && (
        <button type="button" data-testid="voice-join" disabled={!ready || status === "joining"} onClick={() => void calls.join()}>
          Join voice
        </button>
      )}
      {(status === "reconnecting" || away) && (
        <span className="voice-note" data-testid="voice-status" role="status">
          Reconnecting voice
        </span>
      )}
      {notice?.error === true && (
        <span className="voice-error" data-testid="voice-error" role="alert">
          {notice.text}
        </span>
      )}
      {notice?.error === false && (
        <span className="voice-note" data-testid="voice-note">
          {notice.text}
        </span>
      )}
      <VoiceRoster entries={roster} />
    </div>
  );
}

/** Reads voice by itself, so a change of voice never renders the board again. */
export function VoiceBar({ voice, awareness }: { voice: BoardVoice; awareness: Awareness }) {
  const view = useSyncExternalStore(voice.subscribe, () => voice.view);
  const roster = useVoiceRoster(awareness, view.people);
  return <VoiceControls view={view} roster={roster} calls={voice} />;
}
