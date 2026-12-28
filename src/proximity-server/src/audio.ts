/** The audio of a space, carried by LiveKit (ADR-0102). */
import { setTimeout as wait } from "node:timers/promises";
import { AccessToken, RoomServiceClient, ServerError, TrackSource, WebhookReceiver } from "livekit-server-sdk";
import type { Logger } from "pino";
import { forEachBounded } from "./limits.ts";
import { type Audio, type AudioRooms, type Participant, Refusal } from "./types.ts";

export interface AudioSettings {
  /** The internal address of LiveKit's room API. */
  apiUrl: string;
  /** The address that browsers use. */
  publicUrl: string;
  apiKey: string;
  apiSecret: string;
  logger: Pick<Logger, "warn">;
  /** The longest that one call to LiveKit takes. */
  timeoutMs?: number;
}

/** How long a new room waits for its first person, in seconds. */
const EMPTY_SECONDS = 300;
/** How long a room stays after its last person left, in seconds. */
const DEPARTURE_SECONDS = 20;

/** Neither an app id nor a space holds a slash, so the name splits one way only. */
const roomName = (appId: string, space: string): string => `${appId}/${space}`;

/** Gives nothing for a room that this service didn't name. */
function splitRoom(name: string | undefined): { appId: string; space: string } | undefined {
  const [appId, space, ...rest] = name?.split("/") ?? [];
  return appId && space && rest.length === 0 ? { appId, space } : undefined;
}

const statusOf = (err: unknown): number | undefined => (err instanceof ServerError ? err.status : undefined);

export function createAudio(settings: AudioSettings): Audio & AudioRooms {
  const { apiUrl, publicUrl, apiKey, apiSecret, logger, timeoutMs = 5000 } = settings;
  // Failover asks LiveKit Cloud for other regions, and this service has one server.
  const rooms = new RoomServiceClient(apiUrl, apiKey, apiSecret, { requestTimeout: timeoutMs / 1000, failover: false });
  const webhooks = new WebhookReceiver(apiKey, apiSecret);
  /** The time in milliseconds from which a removed peer's new token counts, by room and peer. */
  const cutoffs = new Map<string, number>();

  /** Logs ids and the status only, because an error text can hold more. */
  function unavailable(err: unknown, appId: string, space: string, peerId: string, message: string): Refusal {
    logger.warn({ app: appId, space, peerId, status: statusOf(err) }, message);
    return new Refusal(503, "audio-unavailable");
  }

  async function removeById(appId: string, space: string, peerId: string): Promise<void> {
    const room = roomName(appId, space);
    const now = Date.now();
    // LiveKit keeps a token of the cutoff second itself, so the cutoff is the next second.
    const cutoff = Math.floor(now / 1000) + 1;
    for (const [key, until] of cutoffs) if (until <= now) cutoffs.delete(key);
    cutoffs.set(`${room}/${peerId}`, cutoff * 1000);
    try {
      // An open connection refreshes its own token, so a removal without the cutoff lets the peer return.
      await rooms.removeParticipant(room, peerId, { revokeTokenTs: BigInt(cutoff) });
    } catch (err) {
      // A 404 from a wrong address has another code, and that one removes nobody.
      if (err instanceof ServerError && err.status === 404 && err.code === "not_found") return;
      throw unavailable(err, appId, space, peerId, "audio peer not removed");
    }
  }

  return {
    url: publicUrl,

    async token(app, space, peerId) {
      const room = roomName(app.id, space);
      try {
        // An empty room lapses and LiveKit creates none itself. For a room that exists, this call changes nothing.
        await rooms.createRoom({ name: room, emptyTimeout: EMPTY_SECONDS, departureTimeout: DEPARTURE_SECONDS });
      } catch (err) {
        throw unavailable(err, app.id, space, peerId, "audio room not created");
      }
      // A token from before the cutoff would fail, so a peer who turns voice off and on waits up to a second.
      for (;;) {
        const left = (cutoffs.get(`${room}/${peerId}`) ?? 0) - Date.now();
        if (left <= 0) break;
        await wait(left);
      }
      const token = new AccessToken(apiKey, apiSecret, { identity: peerId, ttl: "30s" });
      token.addGrant({
        roomJoin: true,
        room,
        canPublish: true,
        canPublishSources: [TrackSource.MICROPHONE],
        canSubscribe: true,
        canPublishData: false,
        canUpdateOwnMetadata: false,
      });
      return token.toJwt();
    },

    remove: (app, space, peerId) => removeById(app.id, space, peerId),
    removeById,

    async joined(rawBody, authorization) {
      const event = await webhooks.receive(rawBody, authorization).catch(() => {
        throw new Refusal(401, "unauthorised");
      });
      if (event.event !== "participant_joined") return undefined;
      const peerId = event.participant?.identity;
      const room = splitRoom(event.room?.name);
      return room && peerId ? { ...room, peerId } : undefined;
    },

    async participants(appIds) {
      const listed = await rooms.listRooms().catch((err: unknown) => {
        logger.warn({ status: statusOf(err) }, "audio rooms not listed");
        throw new Refusal(503, "audio-unavailable");
      });
      const ours = listed.map(({ name }) => splitRoom(name)).filter((room) => room !== undefined && appIds.includes(room.appId));
      const found: Participant[] = [];
      await forEachBounded(ours as { appId: string; space: string }[], async ({ appId, space }) => {
        try {
          for (const { identity, tracks } of await rooms.listParticipants(roomName(appId, space))) found.push({ appId, space, peerId: identity, tracks: tracks.length });
        } catch (err) {
          logger.warn({ app: appId, space, status: statusOf(err) }, "audio peers not listed");
          throw err;
        }
      });
      return found;
    },
  };
}
