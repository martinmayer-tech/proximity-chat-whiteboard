import { EventEmitter } from "node:events";
import { AudioPresets, DisconnectReason, RoomEvent, Track } from "livekit-client";
import { vi } from "vitest";
import { FakeTrack } from "./fake-audio.ts";

export class FakePublication {
  kind = "audio";
  source = "microphone";
  setSubscribed = vi.fn();
  track: { mediaStreamTrack: FakeTrack; getRTCStatsReport: () => Promise<Map<string, unknown> | undefined> } | undefined;
}

export class FakeLocalTrack {
  readonly mic: FakeTrack;
  muted = false;
  constructor(mic: FakeTrack) {
    this.mic = mic;
  }
  mute = vi.fn(() => Promise.resolve(void (this.muted = true)));
  unmute = vi.fn(() => Promise.resolve(void (this.muted = false)));
}

/** Records the order of the calls, because the allowlist must go out before the voice. */
export class FakeRoom extends EventEmitter {
  static all: FakeRoom[] = [];
  /** A test sets this to hold or fail the next connect. */
  static onConnect: () => Promise<void> = () => Promise.resolve();
  readonly options: unknown;
  calls: string[] = [];
  address: unknown[] = [];
  allowlists: string[][] = [];
  published: { track: FakeLocalTrack; mutedAtPublish: boolean; options: unknown } | null = null;
  remoteParticipants = new Map<string, { identity: string; trackPublications: Map<string, FakePublication> }>();
  activeSpeakers: { identity: string }[] = [];
  disconnect = vi.fn(() => Promise.resolve());
  localParticipant = {
    setTrackSubscriptionPermissions: (everyone: boolean, list: { participantIdentity: string; allowAll: boolean }[]) => {
      this.calls.push(`allow ${String(everyone)}`);
      this.allowlists.push(list.filter(({ allowAll }) => allowAll).map(({ participantIdentity }) => participantIdentity));
    },
    publishTrack: (track: FakeLocalTrack, options: unknown) => {
      this.calls.push("publish");
      this.published = { track, mutedAtPublish: track.muted, options };
      return Promise.resolve();
    },
  };
  constructor(options: unknown) {
    super();
    this.options = options;
    FakeRoom.all.push(this);
  }
  static get last(): FakeRoom {
    return FakeRoom.all.at(-1)!;
  }
  connect(...address: unknown[]): Promise<void> {
    this.address = address;
    this.calls.push("connect");
    return FakeRoom.onConnect();
  }
  /** Another peer publishes a voice. */
  peer(identity: string): FakePublication {
    const publication = new FakePublication();
    this.remoteParticipants.set(identity, { identity, trackPublications: new Map([["mic", publication]]) });
    this.emit(RoomEvent.TrackPublished, publication, { identity });
    return publication;
  }
  /** A peer that is there already publishes one more track. */
  extra(identity: string, name: string, changes: { kind?: string; source?: string } = {}): FakePublication {
    const publication = Object.assign(new FakePublication(), changes);
    this.remoteParticipants.get(identity)!.trackPublications.set(name, publication);
    this.emit(RoomEvent.TrackPublished, publication, { identity });
    return publication;
  }
  /** LiveKit takes the track out of the list first, and then tells the page. */
  unpublish(identity: string, name: string): void {
    const { trackPublications } = this.remoteParticipants.get(identity)!;
    const publication = trackPublications.get(name);
    trackPublications.delete(name);
    this.emit(RoomEvent.TrackUnpublished, publication, { identity });
  }
  /** LiveKit reports who talks. As the real one does, it keeps everyone else that it knew of. */
  talk(changes: Record<string, boolean>): void {
    const rest = this.activeSpeakers.filter(({ identity }) => !(identity in changes));
    const talking = Object.keys(changes).filter((identity) => changes[identity]);
    this.activeSpeakers = [...rest, ...talking.map((identity) => ({ identity }))];
    this.emit(RoomEvent.ActiveSpeakersChanged, this.activeSpeakers);
  }
  /** LiveKit stops to deliver a voice. */
  withhold(identity: string, mediaStreamTrack: FakeTrack): void {
    this.emit(RoomEvent.TrackUnsubscribed, { mediaStreamTrack }, undefined, { identity });
  }
  /** LiveKit starts to deliver a voice. */
  deliver(identity: string): FakeTrack {
    const mediaStreamTrack = new FakeTrack();
    const publication = this.remoteParticipants.get(identity)?.trackPublications.get("mic");
    const track = { mediaStreamTrack, getRTCStatsReport: () => Promise.resolve(undefined) };
    if (publication) publication.track = track;
    this.emit(RoomEvent.TrackSubscribed, track, publication, { identity });
    return mediaStreamTrack;
  }
}

export const fakeLiveKit = { Room: FakeRoom, LocalAudioTrack: FakeLocalTrack, AudioPresets, RoomEvent, DisconnectReason, Track };
