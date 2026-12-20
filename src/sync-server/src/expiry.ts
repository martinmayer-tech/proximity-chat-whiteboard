/** The longest delay `setTimeout` takes. A longer one fires at once. */
export const MAX_TIMER_MS = 2 ** 31 - 1;

/**
 * Runs `onExpire` once when the clock reaches `expiresAt`, in milliseconds since the epoch (ADR-0083).
 * A 90-day agent token waits past the longest Node timer, so the wait runs in steps.
 * The timer never keeps the process alive. The returned function cancels it.
 */
export function closeAtExpiry(expiresAt: number | undefined, onExpire: () => void): () => void {
  if (expiresAt === undefined) return () => undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = () => {
    const left = expiresAt - Date.now();
    timer = setTimeout(left > MAX_TIMER_MS ? wait : onExpire, Math.min(Math.max(left, 0), MAX_TIMER_MS));
    timer.unref?.();
  };
  wait();
  return () => clearTimeout(timer);
}
