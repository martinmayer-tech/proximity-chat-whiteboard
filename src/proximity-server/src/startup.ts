/** Wires the parts of the service. These steps live apart from main.ts, so tests can import them. */
import { setTimeout as wait } from "node:timers/promises";
import type { Logger } from "pino";
import { loadApps } from "./apps.ts";
import { createAudio } from "./audio.ts";
import { createTokenCheck } from "./auth.ts";
import { createLive } from "./live.ts";
import { createProximityServer, type ProximityServer } from "./server.ts";
import { audioSettings, oidcSettings, readSettings } from "./settings.ts";
import { createSpaces } from "./spaces.ts";
import { createAudioSweep } from "./sweep.ts";
import { createTickets } from "./tickets.ts";

/** The longest that a start waits for the first audio sweep. */
const FIRST_SWEEP_MS = 3000;

/** Builds the whole service from an environment. A bad setting or list of apps throws (ADR-0102). */
export async function buildService(
  env: Record<string, string | undefined>,
  logger: Logger,
  { firstSweepMs = FIRST_SWEEP_MS, sweepMs }: { firstSweepMs?: number; sweepMs?: number } = {},
): Promise<ProximityServer> {
  const settings = readSettings(env);
  const apps = await loadApps(settings.APPS_FILE);
  const voice = audioSettings(settings);
  const audio = voice && createAudio({ ...voice, logger });
  const checkToken = createTokenCheck(oidcSettings(settings), apps);
  const tickets = createTickets();
  const spaces = createSpaces({ audio, tickets, logger, appCount: apps.length });
  const sockets = createLive({ checkToken, spaces, logger });
  const sweep = audio && createAudioSweep({ rooms: audio, appIds: apps.map((app) => app.id), spaces, logger, everyMs: sweepMs });
  const live = {
    ...sockets,
    close() {
      sweep?.stop();
      return sockets.close();
    },
  };
  if (sweep) {
    // People from an earlier run go before anyone joins. An audio server that is down must not hold up the start.
    await Promise.race([sweep.run(), wait(firstSweepMs)]);
    sweep.start();
  }
  logger.info({ apps: apps.map((app) => app.id), voice: audio !== undefined }, "service ready");
  return createProximityServer({
    port: settings.PORT,
    host: settings.HOST,
    trustProxy: settings.TRUST_PROXY,
    apps,
    checkToken,
    spaces,
    live,
    tickets,
    audio,
    logger,
  });
}

/** Wraps a stop, so a second signal waits for the first stop instead of running it again. */
export function stopOnce(stop: (signal: string) => Promise<void>): (signal: string) => Promise<void> {
  let stopping: Promise<void> | undefined;
  return (signal) => (stopping ??= stop(signal));
}
