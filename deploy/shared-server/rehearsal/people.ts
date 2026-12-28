import { createHash, randomBytes, randomUUID } from "node:crypto";
import { request } from "node:https";
import { type Browser, expect, type Page } from "./playwright.ts";
import { authority, backendSecret, settings } from "./settings.ts";

export { expectAudible, talk } from "../../../src/proximity-client/e2e/visitors.ts";

const { DOMAIN: domain, OIDC_ISSUER: issuer } = settings;
export const PAGE = `https://${domain}`;
export const CHAT = `https://chat.${domain}`;
export const MEDIA = `https://media.${domain}`;
const TOKEN_URL = `${issuer}/protocol/openid-connect/token`;
export const BACKEND = "event-storming-backend";

/** How a page may send its audio. `relay` allows TURN over TLS alone, as behind the strictest network. */
export type Way = "any" | "relay";

export interface Answer {
  status: number;
  text: string;
}

export interface Incoming {
  packets: number;
  /** Protocol, address, and port of the other end. */
  remote: string;
  /** The kinds of address that the browser offered, such as `relay over tls`. */
  ownKinds: string[];
}

declare global {
  interface Window {
    /** Every connection of the page, for the tests alone. */
    links: RTCPeerConnection[];
    /** What the page's policy refused. */
    refusals: string[];
  }
}

/** Opens the page in a browser profile of its own. */
export async function open(browser: Browser, way: Way = "any"): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.addInitScript((only) => {
    window.refusals = [];
    document.addEventListener("securitypolicyviolation", (event) => window.refusals.push(`${event.violatedDirective} ${event.blockedURI}`));
    const media = navigator.mediaDevices as MediaDevices | undefined;
    const microphone = media?.getUserMedia.bind(media);
    // Both pages share one fake microphone. Echo cancellation would remove each voice as an echo of the own one.
    if (media && microphone) media.getUserMedia = () => microphone({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });

    window.links = [];
    const limit = (config: RTCConfiguration = {}): RTCConfiguration => {
      if (only !== "relay") return config;
      const iceServers = (config.iceServers ?? []).flatMap((server) => {
        const urls = [server.urls].flat().filter((url) => url.startsWith("turns:"));
        return urls.length ? [{ ...server, urls }] : [];
      });
      return { ...config, iceServers, iceTransportPolicy: "relay" };
    };
    window.RTCPeerConnection = class extends RTCPeerConnection {
      constructor(config?: RTCConfiguration) {
        super(limit(config));
        window.links.push(this);
      }
      override setConfiguration(config?: RTCConfiguration): void {
        super.setConfiguration(limit(config));
      }
    };
  }, way);
  await page.goto(PAGE);
  return page;
}

/** Signs in with the code flow, as the page of an app does, and returns the access token. */
export async function signIn(page: Page, name: string, clientId = "canvas-web"): Promise<string> {
  const verifier = randomBytes(32).toString("base64url");
  const query = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    scope: "openid",
    redirect_uri: `${PAGE}/`,
    state: randomUUID(),
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  });
  await page.goto(`${issuer}/protocol/openid-connect/auth?${query.toString()}`);
  await page.locator("#username").fill(name.toLowerCase());
  await page.locator("#password").fill(settings.PEOPLE_PASSWORD);
  await page.locator("#kc-login").click();
  await page.waitForURL((url) => url.origin === PAGE && url.searchParams.has("code"));
  const code = new URL(page.url()).searchParams.get("code")!;
  const form = { grant_type: "authorization_code", client_id: clientId, redirect_uri: `${PAGE}/`, code, code_verifier: verifier };
  return tokenFrom(page, form);
}

/** Asks Keycloak from inside the page, so its policy and its trust apply. */
async function tokenFrom(page: Page, form: Record<string, string>): Promise<string> {
  const answer = await page.evaluate(
    async ([url, body]) => {
      const response = await fetch(url, { method: "POST", body: new URLSearchParams(body) });
      return { status: response.status, token: ((await response.json()) as { access_token?: string }).access_token };
    },
    [TOKEN_URL, form] as const,
  );
  expect(answer.status).toBe(200);
  return answer.token!;
}

/** A request that no page makes. It goes to Caddy on this machine, and trusts the authority of this run alone. */
export function call(url: string, options: { token?: string; json?: unknown; form?: Record<string, string> } = {}): Promise<Answer> {
  const { hostname, pathname, search } = new URL(url);
  const { token, json, form } = options;
  const body = form ? new URLSearchParams(form).toString() : json === undefined ? undefined : JSON.stringify(json);
  const headers = {
    Host: hostname,
    ...(token === undefined ? {} : { Authorization: `Bearer ${token}` }),
    ...(body === undefined ? {} : { "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json", "Content-Length": Buffer.byteLength(body) }),
  };
  return new Promise((resolve, reject) => {
    const outgoing = request(
      { host: "127.0.0.1", servername: hostname, ca: authority(), path: pathname + search, method: body === undefined ? "GET" : "POST", headers, timeout: 10_000 },
      (response) => {
        let text = "";
        response.setEncoding("utf8").on("data", (chunk: string) => (text += chunk));
        response.on("error", reject).on("end", () => resolve({ status: response.statusCode ?? 0, text }));
      },
    );
    outgoing.on("timeout", () => outgoing.destroy(new Error("no answer in time"))).on("error", reject);
    outgoing.end(body);
  });
}

/** A token of the app's backend, with the secret that the setup script made. */
export async function backendToken(): Promise<string> {
  const { status, text } = await call(TOKEN_URL, { form: { grant_type: "client_credentials", client_id: BACKEND, client_secret: backendSecret() } });
  expect(status).toBe(200);
  return (JSON.parse(text) as { access_token: string }).access_token;
}

/** Signs a person in, gets their ticket as the app's backend does, and joins the space. */
export async function enter(browser: Browser, space: string, name: string, way: Way = "any"): Promise<Page> {
  const page = await open(browser, way);
  const token = await signIn(page, name);
  const { sub } = JSON.parse(Buffer.from(token.split(".")[1]!, "base64url").toString()) as { sub: string };
  const issued = await call(`${CHAT}/api/v1/spaces/${space}/tickets`, { token: await backendToken(), json: { userId: sub } });
  expect(issued.status).toBe(201);
  await page.getByLabel("Service").fill(CHAT);
  await page.getByLabel("Space", { exact: true }).fill(space);
  await page.getByLabel("Access token").fill(token);
  await page.getByLabel("Ticket").fill((JSON.parse(issued.text) as { ticket: string }).ticket);
  await page.getByRole("button", { name: "Join the space" }).click();
  await expect(page.getByRole("status")).toHaveText("In the space");
  return page;
}

/** The connection that carries the voice of others to this page, as the browser counts it. */
export function incoming(page: Page): Promise<Incoming | undefined> {
  return page.evaluate(async () => {
    for (const link of window.links) {
      const entries: Record<string, unknown>[] = [];
      (await link.getStats()).forEach((entry: Record<string, unknown>) => entries.push(entry));
      const audio = entries.find(({ type, packetsReceived }) => type === "inbound-rtp" && Number(packetsReceived) > 0);
      const transport = entries.find(({ type }) => type === "transport");
      const pair = entries.find(({ id }) => id === transport?.selectedCandidatePairId);
      if (!audio || !pair) continue;
      const remote = entries.find(({ id }) => id === pair.remoteCandidateId);
      return {
        packets: Number(audio.packetsReceived),
        remote: `${String(remote?.protocol)} ${String(remote?.address)}:${String(remote?.port)}`,
        ownKinds: [...new Set(entries.filter(({ type }) => type === "local-candidate").map((own) => [own.candidateType, own.relayProtocol].filter(Boolean).join(" over ")))].sort(),
      };
    }
    return undefined;
  });
}
