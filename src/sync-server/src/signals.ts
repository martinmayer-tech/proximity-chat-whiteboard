import { parseSignal } from "board-model";
import type { createWarnOnce } from "./limits.ts";
import { createRateCap } from "./limits.ts";

/** Most signals one connection may send per second (ADR-0009). */
export const SIGNAL_RATE_LIMIT = 60;

/** The parts of a Hocuspocus connection and document that the relay uses. */
export interface RelayConnection {
  sendStateless(payload: string): void;
}

export interface RelayDocument<C extends RelayConnection> {
  getConnections(): C[];
  getClients(connection: C): Set<number>;
  awareness: { getStates(): Map<number, Record<string, unknown>> };
}

function boundClient<C extends RelayConnection>(document: RelayDocument<C>, connection: C): number | undefined {
  return document.getClients(connection).values().next().value;
}

function inVoice<C extends RelayConnection>(document: RelayDocument<C>, clientId: number): boolean {
  const voice = document.awareness.getStates().get(clientId)?.voice;
  return typeof voice === "object" && voice !== null;
}

/**
 * Routes each signal to the one voice peer on the same board whose awareness client id is `to`.
 * Stamps `from` with the sender's client id and drops every other message.
 */
export function createSignalRelay(warnOnce: ReturnType<typeof createWarnOnce>) {
  const allow = createRateCap(SIGNAL_RATE_LIMIT);
  return <C extends RelayConnection>(input: { connection: C; document: RelayDocument<C>; documentName: string; payload: string }) => {
    const { connection, document, documentName, payload } = input;
    if (!allow(connection)) {
      warnOnce(connection, "rate-limited", { documentName, kind: "signal" });
      return;
    }
    const drop = (reason: string) => warnOnce(connection, "signal-dropped", { documentName, reason });
    const signal = parseSignal(payload);
    if (!signal) return drop("malformed");
    const from = boundClient(document, connection);
    const target = document.getConnections().find((other) => other !== connection && document.getClients(other).has(signal.to));
    if (from === undefined || !target) return drop("no-target");
    if (!inVoice(document, from) || !inVoice(document, signal.to)) return drop("not-in-voice");
    target.sendStateless(JSON.stringify({ t: "signal", from, data: signal.data }));
  };
}
