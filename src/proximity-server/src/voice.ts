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
  const { audio, logger, removeAttempts = 5, retryMs = 500 } = options;
  const running = new Set<Promise<void>>();

  /** Tries a few times. Gives whether LiveKit has let the peer go. */
  const remove = async (app: App, space: string, peerId: string): Promise<boolean> => {
    for (let attempt = 1; attempt <= removeAttempts; attempt++) {
      try {
        await audio.remove(app, space, peerId);
        return true;
      } catch {
        // The error itself could hold an address or a token, so the log holds ids only.
        logger.warn({ app: app.id, space, peerId, attempt }, "audio-remove-failed");
      }
      if (attempt < removeAttempts) await sleep(retryMs * 2 ** (attempt - 1));
    }
    logger.error({ app: app.id, space, peerId }, "audio-remove-gave-up");
    return false;
  };

  return {
    line(app, space, peerId) {
      // Each leave starts a new turn, so an answer from an earlier turn counts for nothing.
      let turn = 0;
      let removing: Promise<void> = Promise.resolve();
      /** The turn whose answer is on its way. */
      let asking: number | undefined;
      /** The token call that runs now. Gives whether a token came. */
      let calling: Promise<boolean> | undefined;
      /** Whether LiveKit may hold this peer, because a token came and no removal has worked or runs since. */
      let admitted = false;

      const ask = async (mine: number, give: (token: string) => void, fail: () => void) => {
        // A removal that still runs would throw the peer out again, so the new token waits for it.
        // The audio part itself waits until its new token is younger than the removal.
        await removing;
        if (mine !== turn) return;
        const call = audio.token(app, space, peerId).catch(() => {
          logger.warn({ app: app.id, space, peerId }, "audio-token-failed");
        });
        calling = call.then((token) => token !== undefined);
        const token = await call;
        if (mine !== turn) return;
        calling = undefined;
        asking = undefined;
        if (token === undefined) return fail();
        admitted = true;
        give(token);
      };

      /** Makes later tokens wait for the removal, and a restart too. */
      const track = (work: Promise<unknown>) => {
        const settle = () => void running.delete(done);
        const done = work.then(settle, settle);
        running.add(done);
        removing = done;
      };

      const clear = async () => {
        // Cleared first, so a quick second leave doesn't start the same removal again.
        admitted = false;
        if (!(await remove(app, space, peerId))) admitted = true;
      };

      return {
        grant(give, fail) {
          // The answer that is already on its way serves this ask too.
          if (asking === turn) return;
          asking = turn;
          void ask(turn, give, fail);
        },
        leave() {
          turn += 1;
          const late = calling;
          calling = undefined;
          // A peer without a token can't be in the audio, and a removal would only hold up its next try.
          const work = [];
          if (admitted) work.push(clear());
          if (late) work.push(late.then((came) => (came ? clear() : undefined)));
          if (work.length > 0) track(Promise.all([removing, ...work]));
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
