import { join, type Chat, type JoinOptions } from "./chat.ts";

/** Joins a space, and resolves once the service lets this person in. Rejects with a `ChatError`. */
export function joinSpace(options: JoinOptions): Promise<Chat> {
  return join(options, {
    createSocket: (address) => new WebSocket(address),
    page: window,
    // The import stays dynamic, so a page that never joins voice fetches no LiveKit code (REQ-006).
    loadLiveKit: () => import("livekit-client"),
    getUserMedia: (constraints) => navigator.mediaDevices.getUserMedia(constraints),
    createContext: () => new AudioContext(),
    createAudio: () => new Audio(),
  });
}

export { ChatError, type ChatErrorCode } from "./errors.ts";
export type { Chat, ChatDebug, ChatEvents, ChatStatus, JoinOptions } from "./chat.ts";
export type { EarLevels, SpatialTargets } from "./spatial.ts";
export type { VoiceInfo, VoiceStats } from "./voice.ts";
export { CONTRACT_VERSION, distanceBetween, inRange, rangeGain } from "proximity-model";
export type { AudioPoint, Author, Distances, Person, Point, SpaceMessage, VoiceState } from "proximity-model";
