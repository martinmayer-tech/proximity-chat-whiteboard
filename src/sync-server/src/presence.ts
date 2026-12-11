import { PRESENCE_MAX_BYTES, stampPresence } from "board-model";
import type { Logger } from "pino";
import { ANONYMOUS, type ConnectionUser } from "./auth.ts";

export type DropReason = "malformed" | "other-client" | "too-large";

export interface AwarenessCheck {
  connection: object | undefined;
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

export function createPresenceStamp(logger: Logger): (check: AwarenessCheck) => void {
  const boundClient = new WeakMap<object, number>();
  const logged = new WeakMap<object, Set<DropReason>>();

  const drop = (connection: object, documentName: string, reason: DropReason) => {
    const reasons = logged.get(connection) ?? new Set<DropReason>();
    logged.set(connection, reasons);
    if (reasons.has(reason)) return;
    reasons.add(reason);
    logger.warn({ documentName, reason }, "presence-dropped");
  };

  return ({ connection, context, documentName, states, removedClients }) => {
    // Server-internal writes have no connection and stay as they are.
    if (!connection) return;
    for (const clientId of [...states.keys(), ...removedClients]) {
      if (!boundClient.has(connection)) boundClient.set(connection, clientId);
      if (boundClient.get(connection) === clientId) continue;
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
      states.set(clientId, stamped as unknown as Record<string, unknown>);
    }
  };
}
