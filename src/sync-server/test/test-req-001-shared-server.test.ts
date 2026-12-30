import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const SHARED = `${ROOT}deploy/shared-server/`;
const read = (name: string) => readFileSync(`${SHARED}${name}`, "utf8");

interface Service {
  image?: string;
  user?: string;
  ports?: { host_ip?: string; published?: string; target?: number; protocol?: string }[];
  environment?: Record<string, string>;
  read_only?: boolean;
  cap_drop?: string[];
  cap_add?: string[];
  privileged?: boolean;
  network_mode?: string;
  security_opt?: string[];
  healthcheck?: { test?: string[] };
  mem_limit?: string;
  cpus?: number;
  logging?: { driver?: string; options?: Record<string, string> };
  networks?: Record<string, { ipv4_address?: string } | null>;
  volumes?: { type: string; source: string; target: string; read_only?: boolean; bind?: { create_host_path?: boolean } }[];
}
interface Stack {
  name: string;
  services: Record<string, Service>;
  networks: Record<string, { name: string; external?: boolean }>;
}

const liveKitSecret = randomBytes(32).toString("hex");
const relaySecret = randomBytes(24).toString("hex");
/** What the settings file of the other stack holds. */
const OTHER = { DOMAIN: "example.com", OIDC_ISSUER: "https://auth.example.com/realms/eventstorming", TURN_SECRET: relaySecret };
const OWN = {
  PUBLIC_IP: "203.0.113.10",
  TURN_HOST: "turn.example.com",
  OIDC_JWKS_URL: "http://identity:8080/realms/eventstorming/protocol/openid-connect/certs",
  LIVEKIT_API_SECRET: liveKitSecret,
};

const folder = mkdtempSync(join(tmpdir(), "shared-server-"));
afterAll(() => rmSync(folder, { recursive: true, force: true }));

const lines = (settings: Record<string, string>) => Object.entries(settings).map(([name, value]) => `${name}=${value}\n`).join("");

/** Runs compose.sh with two settings files and no variable of this shell, since a shell variable would win. */
function compose(own: Record<string, string>, other: Record<string, string>, args = ["config", "--format", "json"]) {
  const file = join(folder, "own.env");
  const shared = join(folder, "other.env");
  writeFileSync(shared, lines(other), { mode: 0o600 });
  writeFileSync(file, lines({ ...own, SHARED_ENV_FILE: shared }), { mode: 0o600 });
  const { PATH = "", HOME = "" } = process.env;
  // Another folder, because the operator can start the script from anywhere.
  return spawnSync(`${SHARED}compose.sh`, args, { cwd: folder, encoding: "utf8", env: { PATH, HOME, ENV_FILE: file } });
}

function dockerPresent(): boolean {
  try {
    execFileSync("docker", ["compose", "version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/** The text of one site block of a Caddyfile, up to its closing brace at the start of a line. */
function site(text: string, host: string): string {
  const start = text.indexOf(`${host} {\n`);
  if (start < 0) throw new Error(`no site ${host}`);
  return text.slice(start, text.indexOf("\n}\n", start) + 3);
}

/** The lines that the diffs of the guide add. */
const added = (text: string) => [...text.matchAll(/^\+(?!\+\+)(.*)$/gm)].map(([, line]) => line).join("\n");

describe.skipIf(!dockerPresent())("req-001-shared-server: Compose", () => {
  let stack: Stack;
  let livekit: Service;
  let service: Service;
  beforeAll(() => {
    const { status, stdout, stderr } = compose(OWN, OTHER);
    expect(stderr).toBe("");
    expect(status).toBe(0);
    stack = JSON.parse(stdout) as Stack;
    livekit = stack.services.livekit ?? {};
    service = stack.services["proximity-server"] ?? {};
  });

  it("AC-1: the project is its own, and joins the network of the other stack without owning it", () => {
    expect(stack.name).toBe("proximity");
    expect(Object.keys(stack.services).sort()).toEqual(["livekit", "proximity-server"]);
    expect(Object.keys(stack.networks)).toEqual(["shared"]);
    expect(stack.networks.shared).toMatchObject({ name: "event-storming-server_default", external: true });
    // The relay allows this one address, and a second network would add another.
    expect(livekit.networks).toEqual({ shared: { ipv4_address: "172.30.90.250" } });
    expect(Object.keys(service.networks ?? {})).toEqual(["shared"]);
  });

  it("AC-1: the server publishes the two audio ports only", () => {
    const ports = Object.entries(stack.services).flatMap(([name, { ports: list = [] }]) => list.map((port) => `${name} ${port.published}:${port.target}/${port.protocol}`));
    expect(ports.sort()).toEqual(["livekit 7881:7881/tcp", "livekit 7882:7882/udp"]);
    for (const { network_mode: mode } of Object.values(stack.services)) expect(mode).toBeUndefined();
  });

  it("AC-1: each service has the hardening of the root stack, limits, a health check, and log rotation", () => {
    for (const [name, one] of Object.entries(stack.services)) {
      expect(one, name).toMatchObject({ read_only: true, cap_drop: ["ALL"], security_opt: ["no-new-privileges:true"] });
      expect(one.cap_add, name).toBeUndefined();
      expect(one.privileged, name).toBeUndefined();
      expect(one.healthcheck?.test?.length, name).toBeGreaterThan(1);
      expect(Number(one.mem_limit), name).toBeGreaterThan(0);
      expect(Number(one.cpus), name).toBeGreaterThan(0);
      expect(one.logging, name).toEqual({ driver: "json-file", options: { "max-size": "10m", "max-file": "3" } });
    }
    expect(livekit.user).toBe("65532:65532");
  });

  it("AC-1: LiveKit is the pinned image of the root stack", () => {
    const image = /image: (livekit\/livekit-server:\S+)/.exec(readFileSync(`${ROOT}docker-compose.yml`, "utf8"))?.[1];
    expect(image).toMatch(/@sha256:[0-9a-f]{64}$/);
    expect(livekit.image).toBe(image);
    expect(service.image).toBeUndefined();
  });

  it("AC-3: LiveKit offers both of its addresses, and the relay of the other stack over UDP and TLS", () => {
    const config = livekit.environment?.LIVEKIT_CONFIG ?? "";
    expect(config).toContain('node_ip: "203.0.113.10"\n');
    expect(config).toContain("advertise_internal_ip: true\n");
    expect(config).toContain("use_external_ip: false\n");
    const relays = [...config.matchAll(/- host: "(.*)"\n\s+port: (\d+)\n\s+protocol: (\w+)\n\s+secret: "(.*)"\n/g)].map((match) => match.slice(1));
    expect(relays).toEqual([["turn.example.com", "3478", "udp", relaySecret], ["turn.example.com", "5349", "tls", relaySecret]]);
  });

  it("AC-1: the rest of the LiveKit config equals the one of the root stack", () => {
    const tail = (text: string) => text.slice(text.indexOf("\nroom:\n")).split("\n").map((line) => line.replace(/\s*#.*$/, "")).filter(Boolean);
    const root = tail(readFileSync(`${ROOT}deploy/livekit/livekit.yaml`, "utf8"));
    expect(root).toContain("  auto_create: false");
    expect(tail(livekit.environment?.LIVEKIT_CONFIG ?? "")).toEqual(root);
  });

  it("AC-2: the service trusts Caddy, reads its keys inside Docker, and shares one secret with LiveKit", () => {
    expect(service.environment).toMatchObject({
      TRUST_PROXY: "true",
      OIDC_ISSUER: OTHER.OIDC_ISSUER,
      OIDC_JWKS_URL: OWN.OIDC_JWKS_URL,
      LIVEKIT_API_URL: "http://livekit:7880",
      LIVEKIT_PUBLIC_URL: "wss://media.example.com",
      LIVEKIT_API_SECRET: liveKitSecret,
    });
    expect(livekit.environment?.LIVEKIT_KEYS).toBe(`${service.environment?.LIVEKIT_API_KEY}: ${liveKitSecret}`);
    // The relay secret belongs to LiveKit alone.
    expect(JSON.stringify(service)).not.toContain(relaySecret);
  });

  it("AC-1: a missing list of apps stops the start, and the container can't change the list", () => {
    expect(service.volumes).toEqual([
      { type: "bind", source: `${SHARED}apps.json`, target: service.environment?.APPS_FILE, read_only: true, bind: { create_host_path: false } },
    ]);
  });

  it.each([...Object.keys(OWN), ...Object.keys(OTHER)])("AC-1: Compose stops and names %s when it is empty", (name) => {
    const { status, stderr } = compose({ ...OWN, ...(name in OWN && { [name]: "" }) }, { ...OTHER, ...(name in OTHER && { [name]: "" }) });
    expect(status).not.toBe(0);
    expect(stderr).toContain(`set ${name} to`);
    expect(stderr).not.toContain(liveKitSecret);
    expect(stderr).not.toContain(relaySecret);
  });

  it("AC-1: our settings win over the other stack's, and each default can change", () => {
    const own = { ...OWN, DOMAIN: "example.org", SHARED_NETWORK: "other_default", LIVEKIT_PRIVATE_IP: "172.30.91.250", APPS_FILE: "/srv/apps.json" };
    const other = JSON.parse(compose(own, OTHER).stdout) as Stack;
    expect(other.networks.shared?.name).toBe("other_default");
    expect(other.services.livekit?.networks?.shared?.ipv4_address).toBe("172.30.91.250");
    expect(other.services["proximity-server"]?.environment?.LIVEKIT_PUBLIC_URL).toBe("wss://media.example.org");
    expect(other.services["proximity-server"]?.volumes?.[0]?.source).toBe("/srv/apps.json");
    const moved = JSON.parse(compose({ ...OWN, LIVEKIT_PUBLIC_URL: "wss://voice.example.com:8443" }, OTHER).stdout) as Stack;
    expect(moved.services["proximity-server"]?.environment?.LIVEKIT_PUBLIC_URL).toBe("wss://voice.example.com:8443");
  });
});

describe("req-001-shared-server: compose.sh", () => {
  const { PATH = "" } = process.env;
  const run = (env: Record<string, string>) => spawnSync(`${SHARED}compose.sh`, ["config"], { encoding: "utf8", env: { PATH, ...env } });

  it("AC-1: it stops with a message when a settings file is missing", () => {
    const none = run({ ENV_FILE: join(folder, "none.env") });
    expect(none.status).toBe(1);
    expect(none.stderr).toContain(".env.example");
    const file = join(folder, "alone.env");
    writeFileSync(file, `SHARED_ENV_FILE=${join(folder, "gone.env")}\n`);
    const gone = run({ ENV_FILE: file });
    expect(gone.status).toBe(1);
    expect(gone.stderr).toContain("SHARED_ENV_FILE names no file");
  });

  it("AC-1: it never runs what the settings file holds", () => {
    const mark = join(folder, "mark");
    const file = join(folder, "command.env");
    writeFileSync(file, `SHARED_ENV_FILE=$(touch ${mark})\n`);
    expect(run({ ENV_FILE: file }).status).toBe(1);
    expect(() => statSync(mark)).toThrow();
  });
});

describe("req-001-shared-server: Caddy", () => {
  const caddy = read("Caddyfile.snippet");
  const chat = site(caddy, "chat.{$DOMAIN}");
  const media = site(caddy, "media.{$DOMAIN}");

  it("AC-2: Caddy serves two hosts and nothing else", () => {
    expect([...caddy.matchAll(/^(\S+) \{$/gm)].map((match) => match[1])).toEqual(["chat.{$DOMAIN}", "media.{$DOMAIN}"]);
  });

  it("AC-2: the chat host keeps the webhook and the health check private", () => {
    expect(chat).toContain("\t@internal path /api/v1/livekit /api/v1/livekit/* /healthz\n\trespond @internal 404\n");
    expect(chat.match(/reverse_proxy .+/g)).toEqual(["reverse_proxy proximity-server:1300"]);
    // Trusting another proxy would let a client choose the address that the service counts.
    expect(caddy).not.toMatch(/trusted_proxies|header_up/);
  });

  it("AC-2: the media host passes /rtc only, so the admin API stays private", () => {
    expect(media).toContain("\t@rtc path /rtc /rtc/*\n\thandle @rtc {\n\t\treverse_proxy livekit:7880\n\t}\n\thandle {\n\t\trespond 404\n\t}\n");
    expect(media.match(/reverse_proxy/g)).toHaveLength(1);
  });
});

describe("req-001-shared-server: the example and the guides", () => {
  const guide = read("event-storming.md");

  it("AC-2: both Caddy texts hide the audio token, in the global options that also cover the error log", () => {
    const wanted = ["log {", "format filter {", "request>uri query {", "replace access_token REDACTED", "}", "}", "}"];
    const commented = [...read("Caddyfile.snippet").matchAll(/^#\t(.*)$/gm)].map(([, line = ""]) => line);
    expect(commented.map((line) => line.trim())).toEqual(wanted);
    // The guide's diff puts the same lines after the last global option.
    const after = guide.slice(guide.indexOf(" \t{$CADDY_GLOBAL_OPTION}\n")).split("\n").slice(2, 2 + wanted.length);
    expect(after).toEqual(commented.map((line) => `+\t${line}`));
  });

  it("AC-1: the guide's commands leave one new audio secret in a private file, and no process gets it as an argument", () => {
    const step = /^4\. [^]*?```sh\n([^]*?)```/m.exec(read("README.md").split("\n## Install\n")[1] ?? "")?.[1] ?? "";
    expect(step).toMatch(/^ *printf /m);
    expect(step).not.toMatch(/sed[^\n]*\$\(/);
    const file = join(folder, "guide.env");
    writeFileSync(file, read(".env.example"), { mode: 0o600 });
    const secrets = () => readFileSync(file, "utf8").match(/^LIVEKIT_API_SECRET=.*$/gm) ?? [];
    const seen = new Set<string>();
    // The second run is the change of a secret that "Daily use" describes.
    for (let run = 0; run < 2; run += 1) {
      execFileSync("sh", ["-c", step.replaceAll("deploy/shared-server/.env", file)]);
      expect(secrets()).toHaveLength(1);
      expect(secrets()[0]).toMatch(/^LIVEKIT_API_SECRET=[0-9a-f]{64}$/);
      seen.add(secrets()[0] ?? "");
    }
    expect(seen.size).toBe(2);
    expect(statSync(file).mode & 0o777).toBe(0o600);
  });

  it("AC-3: a command that replaces coturn also replaces the service that shares its process space", () => {
    const commands = [...(guide + read("README.md")).matchAll(/^.*compose\.sh up .*\bcoturn\b.*$/gm)].map(([line]) => line);
    expect(commands).toHaveLength(2);
    for (const line of commands) expect(line).toMatch(/--force-recreate coturn coturn-cert-reload$/);
  });
  const FILES = ["compose.yml", "compose.sh", ".env.example", ".gitignore", "apps.example.json", "Caddyfile.snippet", "setup-keycloak.sh", "README.md", "event-storming.md", "how-it-works.md"];

  it("AC-2: the example uses the clients of Event Storming, by ticket, and one origin", () => {
    const { apps } = JSON.parse(read("apps.example.json")) as { apps: Record<string, unknown> };
    expect(Object.keys(apps)).toEqual(["event-storming"]);
    expect(apps["event-storming"]).toMatchObject({ clientId: "canvas-web", backendClientId: "event-storming-backend", entry: "ticket", origins: ["https://example.com"] });
    for (const page of ["README.md", "event-storming.md"]) expect(read(page)).toContain("event-storming-backend");
  });

  it("AC-1: the example settings name every variable of compose.yml, and hold no value for a needed one", () => {
    const names = new Set([...read("compose.yml").matchAll(/\$\{(\w+)/g)].map((match) => match[1] ?? ""));
    const example = read(".env.example");
    for (const name of names) expect(example, name).toMatch(new RegExp(`^(# )?${name}=`, "m"));
    for (const name of Object.keys(OWN)) expect(example, name).toMatch(new RegExp(`^${name}=$`, "m"));
    // An empty line here would hide the value of the other stack.
    for (const name of Object.keys(OTHER)) expect(example, name).toMatch(new RegExp(`^# ${name}=$`, "m"));
  });

  it("AC-3: the Event Storming edits carry the same Caddy blocks and the same private address", () => {
    const edits = added(guide);
    for (const host of ["chat.{$DOMAIN}", "media.{$DOMAIN}"]) expect(edits).toContain(site(read("Caddyfile.snippet"), host).trimEnd());
    const address = /LIVEKIT_PRIVATE_IP=(\S+)/.exec(read(".env.example"))?.[1];
    expect(read("compose.yml")).toContain(`\${LIVEKIT_PRIVATE_IP:-${address}}`);
    expect([...edits.matchAll(/^ +- --allowed-peer-ip=(\S+)$/gm)].map((match) => match[1])).toEqual([address]);
    expect(edits).toMatch(/^ +- --no-tcp-relay$/m);
    expect(edits).toContain("subnet: 172.30.90.0/24");
    // The address lies outside the range that Docker gives out.
    expect(edits).toContain("ip_range: 172.30.90.0/25");
    expect(Number(address?.split(".").at(-1))).toBeGreaterThan(127);
  });

  it("AC-1: no file holds a real domain, a public address, or a secret", () => {
    // Setup-keycloak.sh and the guides count too, since an operator copies from them.
    for (const name of FILES) {
      const text = read(name).replace(/@sha256:[0-9a-f]{64}/g, "");
      const hosts = [...text.matchAll(/\b(?:[a-z0-9-]+\.)+(?:com|org|net|tech|io|dev|uk)\b/g)].map(([host]) => host);
      expect(hosts.filter((host) => !/(^|\.)example\.com$/.test(host)), name).toEqual([]);
      const addresses = [...text.matchAll(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g)].map(([address]) => address);
      expect(addresses.filter((address) => !/^(172\.30\.90\.\d+|203\.0\.113\.\d+|127\.0\.0\.1|0\.0\.0\.0)$/.test(address)), name).toEqual([]);
      expect(text, name).not.toMatch(/[0-9a-f]{32,}|[A-Za-z0-9+/]{40,}={0,2}(?![\w/.-])/);
      expect(text, name).not.toMatch(/^\w*(?:SECRET|PASSWORD|TOKEN)=[^\s$]/m);
    }
  });

  it("AC-1: Git ignores the settings, the list of apps, and the secrets of a server", () => {
    const ignored = execFileSync("git", ["check-ignore", ".env", "apps.json", "event-storming.secret"], { cwd: SHARED, encoding: "utf8" });
    expect(ignored.trim().split("\n")).toEqual([".env", "apps.json", "event-storming.secret"]);
    expect(spawnSync("git", ["check-ignore", ...FILES], { cwd: SHARED, encoding: "utf8" }).stdout).toBe("");
  });

  it("AC-1: the scripts may run, and hold no secret as a default", () => {
    expect(readdirSync(SHARED)).toEqual(expect.arrayContaining(FILES));
    expect(statSync(`${SHARED}compose.sh`).mode & 0o111).toBe(0o111);
    expect(read("compose.yml")).not.toMatch(/\$\{\w*SECRET:-/);
    expect(read("compose.yml").match(/\$\{\w*SECRET[^}]*\}/g)?.every((use) => use.includes(":?"))).toBe(true);
  });
});

describe("0000127 req-001 and req-002: the guides explain the service, and the app owns its setup", () => {
  const page = () => read("how-it-works.md");
  const source = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

  it("REQ-001 AC-1: the page names each public host and port, and the ports that stay private", () => {
    for (const host of ["chat", "media"]) expect(page()).toContain(`\`${host}.example.com\`, port 443`);
    const published = [...read("compose.yml").matchAll(/^ +- "?(\d+):\1(?:\/(udp|tcp))?"?$/gm)].map(([, port, kind = "tcp"]) => `${port}/${kind.toUpperCase()}`);
    expect(published).toHaveLength(2);
    for (const port of published) expect(page()).toContain(port);
    expect(page()).toContain("Ports 1300 and 7880");
  });

  it("REQ-001 AC-1: the limits of the page are the limits of the code", () => {
    expect(page()).toContain("within 60 seconds");
    expect(source("proximity-server/src/tickets.ts")).toMatch(/60_000|60 \* 1000/);
    expect(page()).toContain("30 seconds to use one");
    expect(source("proximity-server/src/audio.ts")).toContain('ttl: "30s"');
  });

  it("REQ-001 AC-2: the install guide links to the page", () => {
    expect(read("README.md")).toContain("](how-it-works.md)");
  });

  it("REQ-002 AC-1: the app's own script comes first, and setup-keycloak.sh is the other way", () => {
    expect(read("README.md")).toMatch(/9\. Add the app to Keycloak\. If the app's repository has its own script[^\n]*Otherwise/);
    for (const name of ["how-it-works.md", "event-storming.md"]) {
      expect(read(name)).toContain("${PROXIMITY_CLIENT_SECRET}");
      expect(read(name)).toContain("setup-keycloak.sh");
    }
  });
});
