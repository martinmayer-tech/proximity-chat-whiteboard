import { mkdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Browser, type Page } from "@playwright/test";
import { fakeVoiceFile } from "../e2e/fake-voice.ts";
import { startStack } from "../e2e/stack.ts";
import type { EnterOptions, HearingLog, PageReading } from "./crowd/page.ts";
import { browsersWereBusy, judge, type Measured } from "./limits.ts";
import { readOptions } from "./options.ts";
import { machineTimes, memoryMb, processorSeconds, processTree } from "./processes.ts";
import { fewestVoices, percentile, summarise, type Snapshot } from "./readings.ts";
import { startRelay } from "./relay.ts";

const PEOPLE_PER_PAGE = 5;
const READ_MS = 2000;
/** The pause between two people who join voice. */
const JOIN_MS = 300;
const NEVER = 99_999;
const SPACE = "load-check";
const REPORT = fileURLToPath(new URL("../reports/load-check.json", import.meta.url));

const { people, seconds, fullPage } = readOptions(process.argv.slice(2));
const started = Date.now();
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
const round = (value: number, digits = 2): number => Number(value.toFixed(digits));

function launch(mark: string): Promise<Browser> {
  return chromium.launch({
    executablePath: process.env.PW_CHROMIUM_PATH,
    args: [
      mark,
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      `--use-file-for-fake-audio-capture=${fakeVoiceFile()}`,
      "--autoplay-policy=no-user-gesture-required",
      "--disable-background-timer-throttling",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
    ],
  });
}

const names = Array.from({ length: people }, (_, index) => `person-${index + 1}`);
const [first, leaver, dropper] = [names[0], names.at(-2), names.at(-1)] as [string, string, string];
const others = names.filter((name) => name !== leaver && name !== dropper);

const stack = await startStack("chromium", fileURLToPath(new URL("crowd", import.meta.url)));
const relay = await startRelay(stack.service);
const crowdMark = `--load-check-crowd=${process.pid}`;
const fullMark = `--load-check-full=${process.pid}`;
const browsers: Browser[] = [];

async function openPage(browser: Browser, query: string): Promise<Page> {
  const page = await browser.newPage();
  page.on("pageerror", (error) => console.error(`page: ${error.message}`));
  await page.goto(`${stack.page}/${query}`);
  return page;
}

async function run(): Promise<{ measured: Measured; report: Record<string, unknown>; busy: boolean }> {
  const crowd = await launch(crowdMark);
  browsers.push(crowd);
  const crowdPages: Page[] = [];
  const crowdSize = fullPage ? people - 1 : people;
  for (let i = 0; i < Math.ceil(crowdSize / PEOPLE_PER_PAGE); i++) crowdPages.push(await openPage(crowd, "?plain"));
  const pageOf = new Map(names.map((name, index) => [name, crowdPages[index % crowdPages.length] as Page]));
  if (fullPage) {
    const alone = await launch(fullMark);
    browsers.push(alone);
    pageOf.set(first, await openPage(alone, ""));
  }
  const pages = [...new Set(pageOf.values())];
  const on = (name: string): Page => pageOf.get(name) as Page;

  // Everyone stands within hearing range of everyone.
  await Promise.all(
    names.map(async (name, index) => {
      const home = { x: 150 + 90 * (index % 5), y: 150 + 90 * Math.floor(index / 5) };
      const options: EnterOptions = { url: name === dropper ? relay.url : stack.service, space: SPACE, token: await stack.token(name, name), home };
      await on(name).evaluate(([who, what]) => window.crowd.enter(who, what), [name, options] as const);
    }),
  );
  for (const page of pages) await page.evaluate(() => window.crowd.move());
  const joins = await Promise.all(
    names.map(async (name, index) => {
      await sleep(index * JOIN_MS);
      return on(name).evaluate(([who, count]) => window.crowd.talk(who, count), [name, index] as const);
    }),
  );
  // The first person has nobody to hear yet.
  joins.shift();
  await sleep(3000);

  const snapshots: Snapshot[] = [];
  const pageReadings: PageReading[][] = [];
  const read = async (): Promise<void> => {
    const readings = await Promise.all(pages.map((page) => page.evaluate(() => window.crowd.read())));
    pageReadings.push(readings);
    snapshots.push(Object.assign({}, ...readings.map((reading) => reading.people)) as Snapshot);
  };
  const { livekit, service } = stack.pids();
  const use = () => ({
    at: Date.now(),
    livekit: processorSeconds(livekit),
    service: processorSeconds(service),
    crowd: processTree(crowdMark).reduce((sum, pid) => sum + processorSeconds(pid), 0),
    full: fullPage ? processTree(fullMark).reduce((sum, pid) => sum + processorSeconds(pid), 0) : 0,
    machine: machineTimes(),
  });

  const windows = Math.floor((seconds * 1000) / READ_MS);
  const leaveAfter = Math.floor(windows * 0.4);
  const dropAfter = Math.floor(windows * 0.65);
  await read();
  // The first reading ends the waits of the start.
  pageReadings.length = 0;
  const before = use();
  let leftAt = 0;
  let cutAt = 0;
  for (let i = 1; i <= windows; i++) {
    await sleep(before.at + i * READ_MS - Date.now());
    await read();
    if (i === leaveAfter) leftAt = await on(leaver).evaluate((who) => window.crowd.leave(who), leaver);
    if (i === dropAfter) {
      cutAt = Date.now();
      relay.cut();
    }
  }
  const after = use();
  const memory = { livekit: memoryMb(livekit), service: memoryMb(service) };

  const stayed = names.filter((name) => name !== leaver);
  const logs = new Map<string, HearingLog>();
  for (const name of stayed) logs.set(name, await on(name).evaluate((who) => window.crowd.hearing(who), name));
  const lasting = people - 2;
  const leaveTimes = others.map((name) => logs.get(name)?.find(([at, count]) => at >= leftAt && count === lasting)?.[0] ?? leftAt + NEVER);
  // The others lose the voice and get it back. The person who dropped starts from nobody.
  const returnTimes = stayed.map((name) => {
    const changes = (logs.get(name) ?? []).filter(([at]) => at >= cutAt);
    const last = changes.at(-1);
    return changes.length > 1 && last?.[1] === lasting ? last[0] : cutAt + NEVER;
  });

  const time = (after.at - before.at) / 1000;
  const cores = (key: "livekit" | "service" | "crowd" | "full"): number => round((after[key] - before[key]) / time);
  const heard = summarise(snapshots, names);
  // Chromium counts no energy for a person with the whole sound, because the SDK mutes the element beside its own graph.
  const { silentWindows } = summarise(snapshots, fullPage ? names.slice(1) : names);
  const beforeLeave = snapshots.slice(0, leaveAfter + 1);
  const afterLeave = snapshots.slice(leaveAfter + 1, dropAfter + 1);
  const measured: Measured = {
    firstSound: round(percentile(joins.map((join) => join.first), 0.95), 0),
    allVoices: round(percentile(joins.map((join) => join.all), 0.95), 0),
    missingVoices: people - 1 - fewestVoices(beforeLeave, names),
    missingAfterLeave: lasting - fewestVoices(afterLeave, stayed),
    missingAtEnd: lasting - fewestVoices(snapshots.slice(-1), stayed),
    silentWindows,
    packets: round(heard.packetsPerSecond),
    lost: round(heard.lostPercent),
    concealed: round(heard.concealedPercent),
    leave: Math.max(...leaveTimes) - leftAt,
    comeBack: Math.max(...returnTimes) - cutAt,
    livekitCores: cores("livekit"),
    livekitMemory: round(memory.livekit, 0),
    serviceCores: cores("service"),
    serviceMemory: round(memory.service, 0),
  };
  const machineBusy = round(1 - (after.machine.idle - before.machine.idle) / (after.machine.total - before.machine.total));
  const pageLag = round(Math.max(...pageReadings.flat().map(({ lag }) => lag)), 0);
  const report: Record<string, unknown> = {
    medianFirstSoundMs: round(percentile(joins.map((join) => join.first), 0.5), 0),
    medianAllVoicesMs: round(percentile(joins.map((join) => join.all), 0.5), 0),
    pairs: heard.pairs,
    personKbitIn: round(heard.kbitIn, 0),
    personKbitOut: round(heard.kbitOut, 0),
    // Each person's traffic comes from the server, and goes to it.
    serverMbitOut: round((heard.kbitIn * people) / 1000),
    serverMbitIn: round((heard.kbitOut * people) / 1000),
    crowdBrowserCores: cores("crowd"),
    machineBusy,
    machineCores: cpus().length,
    pageLagMs: pageLag,
  };
  if (fullPage) {
    const own = summarise(snapshots, [first]);
    const longTasks = pageReadings.flatMap((readings) => readings[pages.indexOf(on(first))]?.longTasks ?? []);
    report.fullPage = { cores: cores("full"), longTasks: longTasks.length, longestTaskMs: Math.max(0, ...longTasks), concealedPercent: round(own.concealedPercent), packetsPerSecond: round(own.packetsPerSecond), kbitIn: round(own.kbitIn, 0) };
  }
  return { measured, report, busy: browsersWereBusy({ machineBusy, pageLag }) };
}

try {
  const { measured, report, busy } = await run();
  const verdicts = judge(measured, busy);
  const failed = verdicts.filter(({ ok }) => !ok);
  const totalSeconds = Math.round((Date.now() - started) / 1000);
  console.log(`${people} people talked and moved for ${seconds} seconds.\n`);
  console.table(Object.fromEntries(verdicts.map(({ label, value, unit, limit, atLeast, ok }) => [label, { value: `${value} ${unit}`.trim(), limit: `${atLeast ? "at least" : "at most"} ${limit}`, result: ok ? "ok" : "FAILED" }])));
  console.log("Measured without a limit:", report);
  mkdirSync(dirname(REPORT), { recursive: true });
  writeFileSync(REPORT, `${JSON.stringify({ at: new Date().toISOString(), people, seconds, fullPage, totalSeconds, passed: failed.length === 0, busy, measured, report }, null, 2)}\n`);
  if (busy) console.log("The browsers used up this machine, so the wider limits of a full machine apply to what the pages measured.");
  for (const { label, value, unit, limit, atLeast } of failed) console.error(`Past its limit: ${label}: ${value} ${unit}, ${atLeast ? "at least" : "at most"} ${limit}`);
  console.log(`The check took ${totalSeconds} seconds. ${failed.length === 0 ? "Every number is within its limit." : `${failed.length} failed.`}`);
  process.exitCode = failed.length === 0 ? 0 : 1;
  if (failed.length > 0) writeFileSync(REPORT.replace(".json", ".log"), stack.output());
} finally {
  await Promise.all(browsers.map((browser) => browser.close()));
  relay.close();
  await stack.stop();
}
