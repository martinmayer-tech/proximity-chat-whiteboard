/** The longest delay `setTimeout` takes. A longer one fires at once. */
export const MAX_TIMER_MS = 2 ** 31 - 1;

/**
 * Runs `onExpire` once when the clock reaches `expiresAt`, in milliseconds since the epoch.
 * A long wait runs in steps, because one Node timer can't hold it.
 * The timer never keeps the process alive. The returned function cancels it.
 */
export function closeAtExpiry(expiresAt: number, onExpire: () => void, now: () => number = Date.now): () => void {
  let timer: NodeJS.Timeout;
  const wait = () => {
    const left = expiresAt - now();
    timer = setTimeout(left > MAX_TIMER_MS ? wait : onExpire, Math.min(Math.max(left, 0), MAX_TIMER_MS));
    timer.unref();
  };
  wait();
  return () => clearTimeout(timer);
}
