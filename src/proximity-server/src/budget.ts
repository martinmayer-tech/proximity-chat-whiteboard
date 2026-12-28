/** Bounds the memory of the kept messages (ADR-0102). The service holds them for up to a day, and anyone in a space can send them. */
import type { Author } from "proximity-model";

/**
 * The most bytes of messages in the whole service. Each app gets an equal share.
 * The heap grows by several times this under a flood, because Node frees memory late. The container has 256 MB.
 */
export const MAX_MESSAGE_BYTES = 8 * 1024 * 1024;

/** The bytes of a message beside its text and names: the id, the time, the position, and the objects around them. */
export const MESSAGE_OVERHEAD = 640;

/** Estimates the memory of one message, and rather too much than too little. */
export function messageBytes(from: Author, text: string): number {
  // V8 takes one byte for each character of plain text, and two for each unit of any other text.
  const plain = Buffer.byteLength(text) === text.length;
  return MESSAGE_OVERHEAD + 2 * (from.id.length + from.name.length) + (plain ? text.length : 2 * text.length);
}

/** A space that holds messages. */
export interface Holder {
  /** Whether nobody is there. */
  readonly empty: boolean;
  /** The id of its oldest message. Ids sort by time, and this one only ever rises. */
  oldest(): string | undefined;
}

/**
 * A heap with the holder of the oldest message on top. `keyOf` gives nothing for a holder that doesn't belong.
 * Each holder has one entry at most, whose key may be older than its true one. The top is put right when it is read.
 * So a new message costs no scan, however many spaces there are.
 */
function createOldestFirst<T extends Holder>(keyOf: (holder: T) => string | undefined) {
  let heap: { key: string; holder: T }[] = [];
  const queued = new Set<T>();

  const sink = () => {
    let index = 0;
    for (;;) {
      let least = index;
      for (const child of [2 * index + 1, 2 * index + 2]) if (child < heap.length && heap[child]!.key < heap[least]!.key) least = child;
      if (least === index) return;
      [heap[index], heap[least]] = [heap[least]!, heap[index]!];
      index = least;
    }
  };

  const push = (key: string, holder: T) => {
    let index = heap.length;
    heap.push({ key, holder });
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (heap[parent]!.key <= key) return;
      [heap[index], heap[parent]] = [heap[parent]!, heap[index]!];
      index = parent;
    }
  };

  const add = (holder: T) => {
    const key = keyOf(holder);
    if (key === undefined || queued.has(holder)) return;
    queued.add(holder);
    push(key, holder);
  };

  return {
    add,
    first(): T | undefined {
      for (let top = heap[0]; top; top = heap[0]) {
        const key = keyOf(top.holder);
        if (key === top.key) return top.holder;
        if (key === undefined) {
          queued.delete(top.holder);
          const last = heap.pop()!;
          if (last !== top) heap[0] = last;
        } else {
          top.key = key;
        }
        sink();
      }
      return undefined;
    },
    /** Lets go of holders that no longer belong. */
    prune() {
      const holders = [...queued];
      heap = [];
      queued.clear();
      holders.forEach(add);
    },
  };
}

/** The messages of one app. */
export interface MessageBudget<T extends Holder> {
  /** Counts bytes in, or out with a negative number. */
  count: (bytes: number) => void;
  used(): number;
  /** Whether so many more bytes would pass the limit. */
  over(bytes: number): boolean;
  /** Call it when a holder gets a message, and when the last person leaves it. */
  queue(holder: T): void;
  /** The holder whose oldest message goes next: the oldest of the empty spaces, else the oldest of all. */
  next(): T | undefined;
  prune(): void;
}

export function createMessageBudget<T extends Holder>(limit: number): MessageBudget<T> {
  let used = 0;
  const empty = createOldestFirst<T>((holder) => (holder.empty ? holder.oldest() : undefined));
  const all = createOldestFirst<T>((holder) => holder.oldest());
  return {
    count: (bytes) => void (used += bytes),
    used: () => used,
    over: (bytes) => used + bytes > limit,
    queue(holder) {
      empty.add(holder);
      all.add(holder);
    },
    next: () => empty.first() ?? all.first(),
    prune() {
      empty.prune();
      all.prune();
    },
  };
}
