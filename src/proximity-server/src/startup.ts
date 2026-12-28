/** Wires the parts of the service. These steps live apart from main.ts, so tests can import them. */
import type { Logger } from "pino";
import { loadApps } from "./apps.ts";
import { createAudio } from "./audio.ts";
import { createTokenCheck } from "./auth.ts";
import { createLive } from "./live.ts";
import { createProximityServer, type ProximityServer } from "./server.ts";
import { audioSettings, oidcSettings, readSettings } from "./settings.ts";
import { createSpaces } from "./spaces.ts";
import { createTickets } from "./tickets.ts";

/** Builds the whole service from an environment. A bad setting or list of apps throws (ADR-0102). */
export async function buildService(env: Record<string, string | undefined>, logger: Logger): Promise<ProximityServer> {
  const settings = readSettings(env);
  const apps = await loadApps(settings.APPS_FILE);
  const voice = audioSettings(settings);
  const audio = voice && createAudio({ ...voice, logger });
  const checkToken = createTokenCheck(oidcSettings(settings), apps);
  const tickets = createTickets();
  const spaces = createSpaces({ audio, tickets, logger });
  const live = createLive({ checkToken, spaces, logger });
  logger.info({ apps: apps.map((app) => app.id), voice: audio !== undefined }, "service ready");
  return createProximityServer({ port: settings.PORT, host: settings.HOST, apps, checkToken, spaces, live, tickets, audio, logger });
}

/** Wraps a stop, so a second signal waits for the first stop instead of running it again. */
export function stopOnce(stop: (signal: string) => Promise<void>): (signal: string) => Promise<void> {
  let stopping: Promise<void> | undefined;
  return (signal) => (stopping ??= stop(signal));
}
