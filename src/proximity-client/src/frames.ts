import { CONTRACT_VERSION, contractMajor, parseDistances, parseFacing, parsePoint, type Author, type Move, type Person, type RefusedCode, type ServerFrame, type SpaceMessage, type VoiceState } from "proximity-model";

type Fields = Record<string, unknown>;

const VOICE_STATES: readonly unknown[] = ["off", "muted", "live"] satisfies VoiceState[];
const REFUSED_CODES: readonly unknown[] = [
  "rate-limited",
  "invalid-text",
  "no-position",
  "voice-full",
  "no-voice",
  "audio-unavailable",
] satisfies RefusedCode[];

const fields = (value: unknown): Fields => (value ?? {}) as Fields;
const isText = (value: unknown): value is string => typeof value === "string";
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

/** A facing that makes no sense costs the page the facing alone, not the person. */
function facingOf(value: unknown): { facing?: number } {
  const facing = parseFacing(fields(value).facing);
  return facing === undefined ? {} : { facing };
}

function parsePerson(value: unknown): Person | undefined {
  const { peerId, userId, name, position, voice } = fields(value);
  const point = position === null ? null : parsePoint(position);
  if (!isText(peerId) || !isText(userId) || !isText(name) || point === undefined || !VOICE_STATES.includes(voice)) return undefined;
  return { peerId, userId, name, position: point, ...facingOf(value), voice: voice as VoiceState };
}

function parseAuthor(value: unknown): Author | undefined {
  const { kind, id, name } = fields(value);
  if ((kind !== "person" && kind !== "agent") || !isText(id) || !isText(name)) return undefined;
  return { kind, id, name };
}

function parseMessage(value: unknown): SpaceMessage | undefined {
  const { id, at, from, text, position } = fields(value);
  const author = parseAuthor(from);
  const point = parsePoint(position);
  if (!isText(id) || !isText(at) || !author || !isText(text) || !point) return undefined;
  return { id, at, from: author, text, position: point };
}

function parseMove(value: unknown): Move | undefined {
  const { peerId } = fields(value);
  const position = parsePoint(fields(value).position);
  return isText(peerId) && position ? { peerId, position, ...facingOf(value) } : undefined;
}

/** Keeps the good entries of a list. One bad entry doesn't cost the page the others. */
function parseList<T>(value: unknown, parse: (entry: unknown) => T | undefined): T[] | undefined {
  return Array.isArray(value) ? value.map(parse).filter((entry) => entry !== undefined) : undefined;
}

function parseWelcome(frame: Fields): ServerFrame | undefined {
  const { contract, peerId, userId, name, app, space, nearest, maxLength, voice } = frame;
  const distances = parseDistances(frame.distances);
  const people = parseList(frame.people, parsePerson);
  const messages = parseList(frame.messages, parseMessage);
  if (!isText(peerId) || !isText(userId) || !isText(name) || !isText(app) || !isText(space)) return undefined;
  if (!distances || !isCount(nearest) || !isCount(maxLength) || typeof voice !== "boolean" || !people || !messages) return undefined;
  return { type: "welcome", ...(isText(contract) ? { contract } : {}), peerId, userId, name, app, space, distances, nearest, maxLength, voice, people, messages };
}

function parseFields(frame: Fields): ServerFrame | undefined {
  const { type, ref } = frame;
  const withRef = isText(ref) ? { ref } : {};
  switch (type) {
    case "welcome":
      return parseWelcome(frame);
    case "joined":
    case "changed": {
      const person = parsePerson(frame.person);
      return person && { type, person };
    }
    case "left":
      return isText(frame.peerId) ? { type, peerId: frame.peerId } : undefined;
    case "moved": {
      const moves = parseList(frame.moves, parseMove);
      return moves && { type, moves };
    }
    case "message": {
      const message = parseMessage(frame.message);
      return message && { type, message, ...withRef };
    }
    case "audio":
      return isText(frame.url) && isText(frame.token) ? { type, url: frame.url, token: frame.token } : undefined;
    case "pong":
      return { type };
    case "refused":
      return REFUSED_CODES.includes(frame.code) ? { type, code: frame.code as RefusedCode, ...withRef } : undefined;
    default:
      return undefined;
  }
}

/**
 * Whether this is a welcome of another major version of the contract. It reads no other field, because that version may
 * have changed them. A service from before 1.0.0 names no version, and works with this SDK.
 */
export function isForeignWelcome(data: unknown): boolean {
  if (!isText(data)) return false;
  try {
    const { type, contract } = fields(JSON.parse(data));
    return type === "welcome" && isText(contract) && contractMajor(contract) !== contractMajor(CONTRACT_VERSION);
  } catch {
    return false;
  }
}

/** Reads one frame of the service. A frame that is unknown or malformed gives `undefined`, so a newer service breaks no page. */
export function parseServerFrame(data: unknown): ServerFrame | undefined {
  if (!isText(data)) return undefined;
  try {
    return parseFields(fields(JSON.parse(data)));
  } catch {
    return undefined;
  }
}
