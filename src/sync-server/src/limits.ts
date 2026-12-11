import type { Logger } from "pino";

/** Logs one warning per connection, message, and reason, so a noisy client can't flood the log. */
export function createWarnOnce(logger: Logger): (connection: object, msg: string, fields: { documentName: string } & Record<string, string>) => void {
  const seen = new WeakMap<object, Set<string>>();
  return (connection, msg, fields) => {
    const keys = seen.get(connection) ?? new Set<string>();
    seen.set(connection, keys);
    const key = `${msg}:${Object.values(fields).join(":")}`;
    if (keys.has(key)) return;
    keys.add(key);
    logger.warn(fields, msg);
  };
}

/** Allows at most `limit` events per connection in each fixed window of `windowMs` (ADR-0009). */
export function createRateCap(limit: number, windowMs = 1000, now: () => number = Date.now): (connection: object) => boolean {
  const windows = new WeakMap<object, { start: number; count: number }>();
  return (connection) => {
    const time = now();
    const window = windows.get(connection);
    if (!window || time - window.start >= windowMs) {
      windows.set(connection, { start: time, count: 1 });
      return true;
    }
    window.count++;
    return window.count <= limit;
  };
}
