/** Clears the audio of peers that the service no longer knows, after an outage or a crash (ADR-0102). */
import type { Logger } from "pino";
import { forEachBounded } from "./limits.ts";
import type { LiveSpaces } from "./spaces.ts";
import type { AudioRooms, Participant } from "./types.ts";

export interface AudioSweepOptions {
  rooms: AudioRooms;
  appIds: readonly string[];
  spaces: Pick<LiveSpaces, "dropLeftover">;
  logger: Logger;
  /** The wait between the end of one sweep and the start of the next. */
  everyMs?: number;
}

export interface AudioSweep {
  /** Runs one sweep, or joins the one that runs already. It never rejects. */
  run(): Promise<void>;
  /** Sweeps again and again until `stop`. */
  start(): void;
  stop(): void;
}

export function createAudioSweep(options: AudioSweepOptions): AudioSweep {
  const { rooms, appIds, spaces, logger, everyMs = 15_000 } = options;
  let running: Promise<void> | undefined;
  let timer: NodeJS.Timeout | undefined;
  let stopped = false;

  const sweep = async () => {
    let listed: Participant[];
    try {
      listed = await rooms.participants(appIds);
    } catch {
      // The audio part has logged the failure, and the next sweep tries again.
      return;
    }
    let count = 0;
    await forEachBounded(listed, async (participant) => {
      if (await spaces.dropLeftover(participant)) count += 1;
    });
    if (count > 0) logger.info({ count }, "audio-leftovers-removed");
  };

  const run = () => (running ??= sweep().finally(() => (running = undefined)));

  const schedule = () => {
    if (stopped) return;
    timer = setTimeout(() => void run().then(schedule), everyMs);
    timer.unref();
  };

  return {
    run,
    start: schedule,
    stop() {
      stopped = true;
      clearTimeout(timer);
    },
  };
}
