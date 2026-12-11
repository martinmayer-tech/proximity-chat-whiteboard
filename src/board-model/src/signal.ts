/** Voice signals: SDP descriptions and ICE candidates sent to one voice peer (ADR-0009). */

/** Largest signal, in bytes of UTF-8 JSON, that sync-server routes. */
export const SIGNAL_MAX_BYTES = 16384;

export interface SignalDescription {
  type: "offer" | "answer";
  sdp: string;
}

export interface SignalCandidate {
  candidate: string;
  sdpMid?: string | null;
  sdpMLineIndex?: number | null;
  usernameFragment?: string | null;
}

export type SignalData = { description: SignalDescription } | { candidate: SignalCandidate | null };

/** A signal from a client to the server, addressed to one awareness client id. */
export interface OutboundSignal {
  t: "signal";
  to: number;
  data: SignalData;
}

/** A signal from the server to its target, stamped with the sender's awareness client id. */
export interface InboundSignal {
  t: "signal";
  from: number;
  data: SignalData;
}

const utf8 = new TextEncoder();

function isClientId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function optional<T>(value: unknown, check: (v: unknown) => v is T): value is T | null | undefined {
  return value === undefined || value === null || check(value);
}

const isString = (v: unknown): v is string => typeof v === "string";
const isIndex = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;

function parseCandidate(value: unknown): SignalCandidate | null | undefined {
  if (value === null) return null;
  if (typeof value !== "object" || Array.isArray(value)) return undefined;
  const { candidate, sdpMid, sdpMLineIndex, usernameFragment } = value as Record<string, unknown>;
  if (!isString(candidate) || !optional(sdpMid, isString) || !optional(sdpMLineIndex, isIndex)) return undefined;
  if (!optional(usernameFragment, isString)) return undefined;
  const parsed: SignalCandidate = { candidate };
  if (sdpMid !== undefined) parsed.sdpMid = sdpMid;
  if (sdpMLineIndex !== undefined) parsed.sdpMLineIndex = sdpMLineIndex;
  if (usernameFragment !== undefined) parsed.usernameFragment = usernameFragment;
  return parsed;
}

/** Reads signal data. Returns `undefined` for any other shape. */
export function parseSignalData(value: unknown): SignalData | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  if ("description" in record) {
    const description = record.description as Record<string, unknown> | null;
    if (typeof description !== "object" || description === null) return undefined;
    const { type, sdp } = description;
    if ((type !== "offer" && type !== "answer") || !isString(sdp)) return undefined;
    return { description: { type, sdp } };
  }
  if ("candidate" in record) {
    const candidate = parseCandidate(record.candidate);
    return candidate === undefined ? undefined : { candidate };
  }
  return undefined;
}

function parseJson(text: string): Record<string, unknown> | undefined {
  if (utf8.encode(text).length > SIGNAL_MAX_BYTES) return undefined;
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

/** Reads a client's signal text. Returns `undefined` above 16384 bytes or for any other shape. */
export function parseSignal(text: string): OutboundSignal | undefined {
  const value = parseJson(text);
  if (!value || value.t !== "signal" || !isClientId(value.to)) return undefined;
  const data = parseSignalData(value.data);
  return data ? { t: "signal", to: value.to, data } : undefined;
}

/** Reads a relayed signal text from the server. Returns `undefined` for any other shape. */
export function parseInboundSignal(text: string): InboundSignal | undefined {
  const value = parseJson(text);
  if (!value || value.t !== "signal" || !isClientId(value.from)) return undefined;
  const data = parseSignalData(value.data);
  return data ? { t: "signal", from: value.from, data } : undefined;
}
