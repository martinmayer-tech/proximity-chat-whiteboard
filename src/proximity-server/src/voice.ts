/** The audio tokens and removals of each peer, in the right order (ADR-0102). */
import type { Logger } from "pino";
import type { App, Audio } from "./types.ts";

export interface VoiceOptions {
  audio: Audio;
  logger: Logger;
  /** How often a failed removal runs before the service gives up. */
  removeAttempts?: number;
  /** The wait after the first failed removal. Each later wait doubles. */
  retryMs?: number;
  /** The wait between a removal and a new token of the same peer. */
  regrantMs?: number;
}

/** The audio of one peer. */
export interface VoiceLine {
  /** Asks for a token. Calls one of the two, or neither once the peer has left voice. */
  grant(give: (token: string) => void, fail: () => void): void;
  /** Removes the peer from the audio, now and again after a token call that still runs. */
  leave(): void;
  /** Removes a peer whose voice is off, once. Waits for a removal that runs already. Rejects when LiveKit fails. */
  dropLeftover(): Promise<void>;
}

export interface Voice {
  line(app: App, space: string, peerId: string): VoiceLine;
  /** Resolves when no removal runs any more. */
  settled(): Promise<void>;
}

const sleep = (ms: number) => new Promise<void>((resolve) => void setTimeout(resolve, ms).unref());

export function createVoice(options: VoiceOptions): Voice {
  const { audio, logger, removeAttempts = 5, retryMs = 500, regrantMs = 2000 } = options;
  const running = new Set<Promise<void>>();

  const remove = async (app: App, space: string, peerId: string) => {
    for (let attempt = 1; attempt <= removeAttempts; attempt++) {
      try {
        await audio.remove(app, space, peerId);
        return;
      } catch {
        // The error itself could hold an address or a token, so the log holds ids only.
        logger.warn({ app: app.id, space, peerId, attempt }, "audio-remove-failed");
      }
      if (attempt < removeAttempts) await sleep(retryMs * 2 ** (attempt - 1));
    }
    logger.error({ app: app.id, space, peerId }, "audio-remove-gave-up");
  };

  return {
    line(app, space, peerId) {
      // Each leave starts a new turn, so an answer from an earlier turn counts for nothing.
      let turn = 0;
      let removing: Promise<void> = Promise.resolve();
      let readyAt = 0;
      let pending: Promise<void> | undefined;

      const ask = async (mine: number, give: (token: string) => void, fail: () => void) => {
        // A removal that still runs would throw the peer out again, so the new token waits for it.
        await removing;
        // A removal also revokes tokens made in the next second or so, because LiveKit counts in seconds.
        const left = readyAt - performance.now();
        if (left > 0) await sleep(left);
        if (mine !== turn) return;
        let token: string | undefined;
        try {
          token = await audio.token(app, space, peerId);
        } catch {
          logger.warn({ app: app.id, space, peerId }, "audio-token-failed");
        }
        if (mine !== turn) return;
        pending = undefined;
        if (token === undefined) fail();
        else give(token);
      };

      /** Makes later tokens wait for the removal, and a restart too. */
      const track = (work: Promise<unknown>) => {
        const settle = () => {
          readyAt = performance.now() + regrantMs;
          running.delete(done);
        };
        const done = work.then(settle, settle);
        running.add(done);
        removing = done;
      };

      return {
        grant(give, fail) {
          // The answer that is already on its way serves this ask too.
          pending ??= ask(turn, give, fail);
        },
        leave() {
          turn += 1;
          const late = pending;
          pending = undefined;
          const all = [removing, remove(app, space, peerId)];
          if (late) all.push(late.then(() => remove(app, space, peerId)));
          track(Promise.all(all));
        },
        dropLeftover() {
          if (running.has(removing)) return removing;
          const work = audio.remove(app, space, peerId);
          track(work);
          return work;
        },
      };
    },
    async settled() {
      while (running.size > 0) await Promise.all(running);
    },
  };
}
