export interface Throttled {
  (): void;
  cancel(): void;
}

/** Runs at once, then at most once per `ms`. The last call always runs, so the newest value arrives. */
export function throttle(run: () => void, ms: number): Throttled {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let again = false;
  const fire = (): void => {
    again = false;
    timer = setTimeout(() => {
      timer = undefined;
      if (again) fire();
    }, ms);
    run();
  };
  const call = (): void => {
    if (timer === undefined) fire();
    else again = true;
  };
  call.cancel = (): void => {
    clearTimeout(timer);
    timer = undefined;
    again = false;
  };
  return call;
}

const FIRST_WAIT_MS = 500;
const LONGEST_WAIT_MS = 30_000;

/** The wait before try number `failures + 1`. Half of it is random, so pages don't all return at once after a restart. */
export function backoff(failures: number): number {
  const full = Math.min(LONGEST_WAIT_MS, FIRST_WAIT_MS * 2 ** failures);
  return full / 2 + (Math.random() * full) / 2;
}
