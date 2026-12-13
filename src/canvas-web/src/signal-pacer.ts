/** The signals a page may send at once (ADR-0032). */
export const SIGNAL_BURST = 10;

/** The signals a page earns back each second. With the burst, any 1000 ms window holds at most 50 (ADR-0032). */
export const SIGNAL_REFILL_PER_SECOND = 40;

export interface SignalPacer {
  /** Queues a payload for one peer, and sends it at once if the bucket allows. */
  push(payload: string, peer?: number): void;
  /** Drops every queued payload for one peer, as when its link closes (ADR-0046). */
  drop(peer: number): void;
  /** Drops every queued payload and stops the timer. */
  clear(): void;
}

/** Sends payloads in order through a token bucket, so a page stays under the relay cap of ADR-0009. */
export function createSignalPacer(send: (payload: string) => void, burst = SIGNAL_BURST, perSecond = SIGNAL_REFILL_PER_SECOND): SignalPacer {
  const queue: Array<{ payload: string; peer: number | undefined }> = [];
  let tokens = burst;
  let last = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const drain = (): void => {
    timer = undefined;
    const now = Date.now();
    tokens = Math.min(burst, tokens + ((now - last) * perSecond) / 1000);
    last = now;
    while (queue.length > 0 && tokens >= 1) {
      tokens -= 1;
      send(queue.shift()!.payload);
    }
    if (queue.length > 0) timer = setTimeout(drain, Math.ceil(((1 - tokens) * 1000) / perSecond));
  };

  return {
    push(payload, peer) {
      queue.push({ payload, peer });
      if (timer === undefined) drain();
    },
    drop(peer) {
      for (let index = queue.length - 1; index >= 0; index--) if (queue[index]!.peer === peer) queue.splice(index, 1);
    },
    clear() {
      queue.length = 0;
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
    },
  };
}
