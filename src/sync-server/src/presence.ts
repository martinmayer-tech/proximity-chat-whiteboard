import { PRESENCE_MAX_BYTES, stampPresence } from "board-model";
import { ANONYMOUS, type ConnectionUser } from "./auth.ts";
import { createRateCap, type createWarnOnce } from "./limits.ts";

/** Most awareness updates one connection may send per second (ADR-0009). */
export const AWARENESS_RATE_LIMIT = 30;

export type DropReason = "malformed" | "other-client" | "too-large";

/** The parts of a Hocuspocus document that the ownership check reads. */
export interface AwarenessDocument<C extends object> {
  getConnections(): C[];
  getClients(connection: C): Set<number>;
}

export interface AwarenessCheck<C extends object = object> {
  connection: C | undefined;
  document: AwarenessDocument<C>;
  context: { user?: ConnectionUser } | undefined;
  documentName: string;
  states: Map<number, Record<string, unknown>>;
  removedClients: Set<number>;
}

/**
 * Stamps each inbound awareness state with the connection user and drops bad states (ADR-0008).
 * Each connection binds the first awareness client id it sends.
 */
const utf8 = new TextEncoder();

export function createPresenceStamp(warnOnce: ReturnType<typeof createWarnOnce>) {
  const boundClient = new WeakMap<object, number>();
  const allow = createRateCap(AWARENESS_RATE_LIMIT);
  const drop = (connection: object, documentName: string, reason: DropReason) =>
    warnOnce(connection, "presence-dropped", { documentName, reason });

  return <C extends object>({ connection, document, context, documentName, states, removedClients }: AwarenessCheck<C>) => {
    // Server-internal writes have no connection and stay as they are.
    if (!connection) return;
    // Over the cap, keep only removals, so a peer that leaves still disappears.
    if (states.size > 0 && !allow(connection)) {
      states.clear();
      warnOnce(connection, "rate-limited", { documentName, kind: "awareness" });
    }
    // A client id belongs to the first connection that holds it, until it leaves (ADR-0031).
    const heldElsewhere = (clientId: number): boolean =>
      document.getConnections().some((other) => other !== connection && document.getClients(other).has(clientId));
    for (const clientId of [...states.keys(), ...removedClients]) {
      if (!heldElsewhere(clientId)) {
        if (!boundClient.has(connection)) boundClient.set(connection, clientId);
        if (boundClient.get(connection) === clientId) continue;
      }
      states.delete(clientId);
      removedClients.delete(clientId);
      drop(connection, documentName, "other-client");
    }
    for (const [clientId, state] of states) {
      if (utf8.encode(JSON.stringify(state)).length > PRESENCE_MAX_BYTES) {
        states.delete(clientId);
        drop(connection, documentName, "too-large");
        continue;
      }
      const user = context?.user ?? ANONYMOUS;
      const id = user.userId === ANONYMOUS.userId ? `anonymous-${clientId}` : user.userId;
      const stamped = stampPresence(state, { id, name: user.name });
      if (!stamped) {
        states.delete(clientId);
        drop(connection, documentName, "malformed");
        continue;
      }
      // Agents never join voice, so the relay drops every signal to or from them (ADR-0031).
      if (user.agentTokenId !== undefined) stamped.voice = null;
      states.set(clientId, stamped as unknown as Record<string, unknown>);
    }
  };
}
