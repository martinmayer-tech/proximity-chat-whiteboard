import type { Logger } from "pino";

/** The exit code after a stop. Boards left unstored lost edits, so the stop fails (ADR-0038). */
export function exitCodeAfterStop(unstored: readonly string[], logger: Logger): number {
  if (unstored.length === 0) return 0;
  logger.error({ boards: unstored }, "boards not stored");
  return 1;
}
