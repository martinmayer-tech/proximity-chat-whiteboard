/* global window, document, LivekitClient, AudioContext, MediaStream */
// Runs in the browser. The tests call these functions through livekit-check/browser.ts.
const rooms = new Map();
const context = new AudioContext();

function tone() {
  const source = context.createOscillator();
  const out = context.createMediaStreamDestination();
  source.connect(out);
  source.start();
  return out.stream.getAudioTracks()[0];
}

/** Every publication that this room sees from the other peer. */
const publications = (me, other) => [
  ...(rooms.get(me).room.remoteParticipants.get(other)?.trackPublications.values() ?? []),
];

window.voices = {
  /** Joins, and gives the refusal's reason if LiveKit says no. */
  async join(peerId, url, token, speak) {
    const room = new LivekitClient.Room();
    const entry = { room, ended: undefined, data: 0 };
    room.on("disconnected", (reason) => (entry.ended = LivekitClient.DisconnectReason[reason]));
    room.on("dataReceived", () => entry.data++);
    try {
      await room.connect(url, token, { autoSubscribe: false });
    } catch (err) {
      return { refused: LivekitClient.ConnectionErrorReason[err.reason] ?? String(err) };
    }
    rooms.set(peerId, entry);
    if (speak) await room.localParticipant.publishTrack(tone(), { source: "microphone", dtx: false });
    return { room: room.name, identity: room.localParticipant.identity };
  },
  /** Publishes more voices, as a changed page could. Gives how many LiveKit took. */
  async publishMore(peerId, count) {
    const { localParticipant } = rooms.get(peerId).room;
    for (let index = 0; index < count; index++) {
      await localParticipant.publishTrack(tone(), { source: "microphone", name: `more-${index}`, dtx: false });
    }
    return localParticipant.trackPublications.size;
  },
  /** The token that the client holds now. LiveKit replaces it soon after a join. */
  heldToken: (peerId) => rooms.get(peerId).room.engine.token,
  ended: (peerId) => rooms.get(peerId).ended ?? null,
  dataCount: (peerId) => rooms.get(peerId).data,
  published: (me, other) => publications(me, other).map((publication) => publication.source),
  allowOnly: (peerId, listeners) =>
    rooms.get(peerId).room.localParticipant.setTrackSubscriptionPermissions(
      false,
      listeners.map((participantIdentity) => ({ participantIdentity, allowAll: true })),
    ),
  /** Asks for the voice. A voice reaches Web Audio in Chromium only with an element attached. */
  ask(me, other) {
    const found = publications(me, other);
    for (const publication of found) publication.setSubscribed(true);
    return found.length;
  },
  /** The loudness and the bytes of a voice so far, straight from the connection. */
  async heard(me, other) {
    let bytes = 0;
    let energy = 0;
    for (const publication of publications(me, other)) {
      if (!publication.track) continue;
      const element = document.getElementById(publication.trackSid + me) ?? document.createElement("audio");
      if (!element.id) {
        element.id = publication.trackSid + me;
        element.srcObject = new MediaStream([publication.track.mediaStreamTrack]);
        document.body.append(element);
        await element.play();
      }
      const stats = await publication.track.receiver.getStats();
      for (const entry of stats.values()) {
        if (entry.type !== "inbound-rtp") continue;
        bytes += entry.bytesReceived;
        energy += entry.totalAudioEnergy ?? 0;
      }
    }
    return { bytes, energy };
  },
  /** Tries what an audio token must not allow. Gives the names of the attempts that LiveKit accepted. */
  async overreach(peerId) {
    const { localParticipant } = rooms.get(peerId).room;
    const canvas = document.createElement("canvas");
    canvas.getContext("2d");
    const picture = () => canvas.captureStream().getVideoTracks()[0];
    const attempts = {
      camera: () => localParticipant.publishTrack(picture(), { source: "camera" }),
      screen: () => localParticipant.publishTrack(picture(), { source: "screen_share" }),
      metadata: () => localParticipant.setMetadata("changed"),
      name: () => localParticipant.setName("Someone Else"),
    };
    const accepted = [];
    for (const [name, attempt] of Object.entries(attempts)) {
      await attempt().then(
        () => accepted.push(name),
        () => undefined,
      );
    }
    // The client sends data without waiting for an answer, so the test counts what others receive.
    await localParticipant.publishData(new Uint8Array([1]), { reliable: true }).catch(() => undefined);
    return accepted;
  },
};
