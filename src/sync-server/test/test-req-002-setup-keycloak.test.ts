import { execFile, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { chmod, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

/** Mutation runs copy this package to another folder, so the root is looked up instead of counted. */
function repositoryRoot(): string {
  let folder = dirname(fileURLToPath(import.meta.url));
  while (!existsSync(join(folder, "pnpm-workspace.yaml"))) folder = dirname(folder);
  return folder;
}
const SCRIPT = join(repositoryRoot(), "deploy/shared-server/setup-keycloak.sh");

interface Mapper {
  id: string;
  name: string;
  protocolMapper: string;
  config: Record<string, string>;
}
interface Client {
  id: string;
  clientId: string;
  secret?: string;
  protocolMappers: Mapper[];
  [field: string]: unknown;
}
interface State {
  realm: string;
  clients: Client[];
  realmRoles: string[];
  clientRoles: string[];
  /** The start of a command that fails, and what it does before that. */
  failure?: { command: string; message: string; saves?: boolean };
}
interface Call {
  args: string[];
  signedIn: boolean;
}

/** Stands in for kcadm with the same output formats, so CI needs no Keycloak. */
const FAKE_KCADM = `#!${process.execPath}
const fs = require("node:fs");
const { FAKE_DIR, KC_CLI_PASSWORD, KC_BOOTSTRAP_ADMIN_PASSWORD } = process.env;
const args = process.argv.slice(2);
const option = (name) => { const at = args.indexOf(name); return at < 0 ? undefined : args[at + 1]; };
const fail = (text) => { process.stderr.write("Picked up JAVA_TOOL_OPTIONS: noise\\n" + text + "\\n"); process.exit(1); };
const session = option("--config");
fs.appendFileSync(FAKE_DIR + "/calls", JSON.stringify({ args, signedIn: fs.existsSync(session) }) + "\\n");
const state = JSON.parse(fs.readFileSync(FAKE_DIR + "/state", "utf8"));
const save = () => fs.writeFileSync(FAKE_DIR + "/state", JSON.stringify(state));
const failure = state.failure;
const fails = failure && args.join(" ").startsWith(failure.command);
const body = args.includes("-f") ? fs.readFileSync(0, "utf8") : "";
const refuse = () => { let secret = ""; try { secret = JSON.parse(body).secret; } catch {} fail(failure.message.replace("%s", secret)); };
if (fails && !failure.saves) refuse();
if (args[0] === "config") {
  if (KC_CLI_PASSWORD !== KC_BOOTSTRAP_ADMIN_PASSWORD) fail("Invalid user credentials");
  fs.writeFileSync(session, "session");
  process.stderr.write("Logging into server\\n");
  process.exit(0);
}
if (!fs.existsSync(session)) fail("No server or realm specified");
if (option("-r") !== state.realm) fail("Resource not found for url: realms/" + option("-r"));

const client = state.clients.find((one) => one.id === args[1].split("/")[1]);
const print = (value) => {
  const fields = (option("--fields") ?? "").split(",").filter(Boolean).map((field) => field.replace("(*)", ""));
  const pick = (one) => fields.length ? Object.fromEntries(fields.filter((field) => field in one).map((field) => [field, one[field]])) : one;
  if (option("--format") !== "csv") return console.log(JSON.stringify(Array.isArray(value) ? value.map(pick) : pick(value), null, 2).replaceAll('":', '" :'));
  for (const one of [value].flat()) console.log(fields.map((field) => one[field]).join(","));
};
const path = args[1];
if (args[0] === "get") {
  if (path === "clients") print(state.clients.filter((one) => "clientId=" + one.clientId === option("-q")));
  else if (path === "users/robot/role-mappings/realm") print(state.realmRoles.map((name) => ({ name })));
  else if (path === "users/robot/role-mappings") print(state.clientRoles.length ? { clientMappings: { some: state.clientRoles } } : {});
  else if (!client) fail("Not found " + path);
  else if (path.endsWith("/service-account-user")) print({ id: "robot" });
  else if (path.endsWith("/protocol-mappers/models")) print(client.protocolMappers);
  else if (path.includes("/protocol-mappers/models/")) print(client.protocolMappers.find((one) => one.id === path.split("/").at(-1)));
  else print(client);
} else if (args[0] === "create") {
  const made = { id: "new-" + Math.random().toString(36).slice(2), bearerOnly: false, ...JSON.parse(body) };
  made.protocolMappers?.forEach((one, index) => { one.id = made.id + "-mapper-" + index; });
  if (path === "clients") state.clients.push(made);
  else client.protocolMappers.push(made);
  save();
  if (fails) refuse();
  if (args.includes("-i")) console.log(made.id);
  else process.stderr.write("Created new model with id '" + made.id + "'\\n");
} else fail("Unknown command " + args.join(" "));
`;

/** Runs the command that `docker compose exec` would run in the container. */
const FAKE_DOCKER = `#!${process.execPath}
const { spawnSync } = require("node:child_process");
const args = process.argv.slice(2);
require("node:fs").appendFileSync(process.env.FAKE_DIR + "/docker", JSON.stringify(args) + "\\n");
const at = args.indexOf("bash");
const inside = args.slice(at + 1).map((arg) => (arg === "/opt/keycloak/bin/kcadm.sh" ? process.env.FAKE_DIR + "/kcadm" : arg));
process.exit(spawnSync("bash", inside, { stdio: "inherit" }).status);
`;

const audience = (config: Record<string, string> = {}, name = "proximity-chat audience"): Mapper => ({
  id: randomBytes(4).toString("hex"),
  name,
  protocolMapper: "oidc-audience-mapper",
  config: { "included.custom.audience": "proximity-chat", "access.token.claim": "true", "id.token.claim": "false", ...config },
});
const page = (...protocolMappers: Mapper[]): Client => ({ id: "page-id", clientId: "canvas-web", publicClient: true, protocolMappers });
const backend = (change: Record<string, unknown> = {}): Client => ({
  id: "backend-id",
  clientId: "es-backend",
  secret: "kept",
  enabled: true,
  publicClient: false,
  bearerOnly: false,
  clientAuthenticatorType: "client-secret",
  standardFlowEnabled: false,
  implicitFlowEnabled: false,
  directAccessGrantsEnabled: false,
  serviceAccountsEnabled: true,
  attributes: { realm_client: "false" },
  protocolMappers: [audience()],
  ...change,
});

const NAMES = ["--realm", "demo", "--page", "canvas-web", "--backend", "es-backend"];

// Each test starts several processes in turn, which takes over 5 seconds on a busy CI machine.
describe("req-002-setup-keycloak", { timeout: 20_000 }, () => {
  let folder: string;
  let secretFile: string;
  let password: string;

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), "setup-keycloak-"));
    secretFile = join(folder, "backend-secret");
    password = randomBytes(12).toString("hex");
    await mkdir(join(folder, "tmp"));
    for (const [name, text] of [["kcadm", FAKE_KCADM], ["docker", FAKE_DOCKER]] as const) {
      await mkdir(join(folder, "bin"), { recursive: true });
      const file = name === "docker" ? join(folder, "bin", name) : join(folder, name);
      await writeFile(file, text);
      await chmod(file, 0o755);
    }
    await given({});
  });
  afterEach(() => rm(folder, { recursive: true }));

  const given = (state: Partial<State>) =>
    writeFile(
      join(folder, "state"),
      JSON.stringify({ realm: "demo", clients: [page()], realmRoles: ["default-roles-demo"], clientRoles: [], ...state }),
    );
  const state = async () => JSON.parse(await readFile(join(folder, "state"), "utf8")) as State;
  const lines = async (name: string) =>
    existsSync(join(folder, name)) ? (await readFile(join(folder, name), "utf8")).trim().split("\n") : [];
  const calls = async () => (await lines("calls")).map((line) => JSON.parse(line) as Call);
  const writes = async () => (await calls()).filter((call) => !["get", "config"].includes(String(call.args[0])));

  const environment = (change: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv => ({
    PATH: `${join(folder, "bin")}${delimiter}${process.env.PATH}`,
    TMPDIR: join(folder, "tmp"),
    FAKE_DIR: folder,
    KCADM: join(folder, "kcadm"),
    KC_BOOTSTRAP_ADMIN_PASSWORD: password,
    ...change,
  });

  /** Runs the script, and checks what holds for every run: no secret in sight and no session left. */
  async function run(args: string[], env: NodeJS.ProcessEnv = {}) {
    const result = await new Promise<{ code: number; stdout: string; stderr: string }>((resolve) => {
      const child = execFile("bash", [SCRIPT, ...args], { env: environment(env) }, (_err, stdout, stderr) =>
        resolve({ code: Number(child.exitCode), stdout, stderr }),
      );
      child.stdin?.end();
    });
    const seen = [result.stdout, result.stderr, ...(await lines("calls")), ...(await lines("docker"))].join("\n");
    const secrets = [password, ...(await state()).clients.map((client) => client.secret)];
    if (existsSync(secretFile)) secrets.push((await readFile(secretFile, "utf8")).trim());
    for (const secret of secrets) if (secret && secret !== "kept") expect(seen).not.toContain(secret);
    expect(await readdir(join(folder, "tmp"))).toEqual([]);
    return result;
  }
  const setUp = (...more: string[]) => run([...NAMES, "--secret-file", secretFile, ...more]);

  it("adds the mapper to the page and makes the backend's client", async () => {
    const result = await setUp();
    expect(result).toMatchObject({ code: 0, stderr: "" });
    expect(result.stdout).toContain("Added: the client es-backend");
    expect(result.stdout).toContain("Added: the audience mapper of canvas-web");
    const { clients } = await state();
    const mapper = {
      name: "proximity-chat audience",
      protocol: "openid-connect",
      protocolMapper: "oidc-audience-mapper",
      config: {
        "included.custom.audience": "proximity-chat",
        "access.token.claim": "true",
        "id.token.claim": "false",
        "introspection.token.claim": "true",
      },
    };
    expect(clients).toHaveLength(2);
    expect(clients[0]?.protocolMappers).toMatchObject([mapper]);
    expect(clients[1]).toMatchObject({
      clientId: "es-backend",
      enabled: true,
      protocol: "openid-connect",
      publicClient: false,
      clientAuthenticatorType: "client-secret",
      standardFlowEnabled: false,
      implicitFlowEnabled: false,
      directAccessGrantsEnabled: false,
      serviceAccountsEnabled: true,
      fullScopeAllowed: false,
      protocolMappers: [mapper],
    });
    const secret = await readFile(secretFile, "utf8");
    expect(secret).toMatch(/^[0-9a-f]{64}\n$/);
    expect(clients[1]?.secret).toBe(secret.trim());
    expect((await stat(secretFile)).mode & 0o777).toBe(0o600);
  });

  it("AC-1: changes nothing on a second run, and says so", async () => {
    await setUp();
    const [before, secret, count] = [await state(), await readFile(secretFile, "utf8"), (await writes()).length];
    const result = await setUp();
    expect(result).toMatchObject({ code: 0, stderr: "" });
    expect(result.stdout).toContain("Nothing to change.");
    expect(result.stdout).not.toContain("Added");
    expect(await state()).toEqual(before);
    expect(await readFile(secretFile, "utf8")).toBe(secret);
    expect(await writes()).toHaveLength(count);
  });

  it("lists what is missing with --check, and changes nothing", async () => {
    const before = await state();
    const result = await setUp("--check");
    expect(result.code).toBe(3);
    expect(result.stdout).toContain("Missing: the audience mapper of canvas-web");
    expect(result.stdout).toContain("Missing: the client es-backend");
    expect(await state()).toEqual(before);
    expect(await writes()).toEqual([]);
    expect(existsSync(secretFile)).toBe(false);
    await given({ clients: [page(audience()), backend()] });
    expect(await run([...NAMES, "--check"])).toMatchObject({ code: 0, stderr: "" });
  });

  it("adds only the missing mappers, and keeps the secret of an existing client", async () => {
    await given({ clients: [page(audience({ "included.custom.audience": "sync-server" }, "other")), backend({ protocolMappers: [] })] });
    expect((await run([...NAMES, "--check"])).code).toBe(3);
    const result = await run(NAMES);
    expect(result).toMatchObject({ code: 0, stderr: "" });
    const { clients } = await state();
    expect(clients.map((client) => client.protocolMappers.length)).toEqual([2, 1]);
    expect(clients[1]?.secret).toBe("kept");
    expect(existsSync(secretFile)).toBe(false);
  });

  it("takes a mapper with another name when it does the same", async () => {
    await given({ clients: [page(audience({}, "chat, by hand")), backend()] });
    expect((await run(NAMES)).stdout).toContain("Nothing to change.");
  });

  it.each([
    ["a mapper that leaves access tokens out", [page(audience({ "access.token.claim": "false" })), backend()], "mapper"],
    ["a mapper that marks id tokens too", [page(audience({ "id.token.claim": "true" })), backend()], "mapper"],
    ["a mapper of that name for another audience", [page(audience({ "included.custom.audience": "x" })), backend()], "mapper"],
    ["a mapper of that name and another kind", [page({ ...audience(), protocolMapper: "oidc-hardcoded-claim-mapper" }), backend()], "mapper"],
    ["a public backend", [page(), backend({ publicClient: true })], "publicClient"],
    ["a disabled backend", [page(), backend({ enabled: false })], "enabled"],
    ["a backend with the code flow", [page(), backend({ standardFlowEnabled: true })], "standardFlowEnabled"],
    ["a backend with the implicit flow", [page(), backend({ implicitFlowEnabled: true })], "implicitFlowEnabled"],
    ["a backend with the password flow", [page(), backend({ directAccessGrantsEnabled: true })], "directAccessGrantsEnabled"],
    ["a backend with no service account", [page(), backend({ serviceAccountsEnabled: false })], "serviceAccountsEnabled"],
    ["a backend with a key pair", [page(), backend({ clientAuthenticatorType: "client-jwt" })], "clientAuthenticatorType"],
    ["a backend with the device flow", [page(), backend({ attributes: { "oauth2.device.authorization.grant.enabled": "true" } })], "device"],
    ["a backend with the CIBA flow", [page(), backend({ attributes: { "oidc.ciba.grant.enabled": "true" } })], "ciba"],
  ])("refuses %s, and changes nothing", async (_name, clients, word) => {
    await given({ clients });
    const before = await state();
    for (const more of [[], ["--check"]]) {
      const result = await setUp(...more);
      expect(result.code).toBe(2);
      expect(result.stdout).toMatch(new RegExp(`Conflict: .*${word}`));
      expect(result.stderr).toContain("Nothing was changed.");
    }
    expect(await state()).toEqual(before);
    expect(await writes()).toEqual([]);
  });

  it.each([{ realmRoles: ["default-roles-demo", "team-owner"] }, { clientRoles: ["manage-users"] }])(
    "refuses a backend with extra roles: %o",
    async (roles) => {
      await given({ clients: [page(), backend()], ...roles });
      const result = await setUp();
      expect(result.code).toBe(2);
      expect(result.stdout).toMatch(/Conflict: .*role/);
      expect(await writes()).toEqual([]);
    },
  );

  it("refuses to overwrite a file, and needs a name for it", async () => {
    await writeFile(secretFile, "mine");
    const taken = await setUp();
    expect(taken.code).toBe(2);
    expect(taken.stderr).toContain("exists");
    expect(await readFile(secretFile, "utf8")).toBe("mine");
    const unnamed = await run(NAMES);
    expect(unnamed.code).toBe(2);
    expect(unnamed.stderr).toContain("--secret-file");
    expect((await run([...NAMES, "--secret-file", join(folder, "none", "file")])).code).toBe(2);
    expect(await writes()).toEqual([]);
  });

  it("removes the unused file when Keycloak refuses the client, and stops there", async () => {
    await given({ failure: { command: "create clients -r", message: "refused %s" } });
    const result = await setUp();
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("refused");
    expect(result.stderr).not.toContain("Picked up");
    expect(existsSync(secretFile)).toBe(false);
    expect(await writes()).toHaveLength(1);
  });

  it("keeps the file when the client was made but the answer got lost", async () => {
    await given({ failure: { command: "create clients -r", message: "timeout %s", saves: true } });
    const result = await setUp();
    expect(result.code).toBe(2);
    expect(result.stderr).toContain(secretFile);
    expect((await readFile(secretFile, "utf8")).trim()).toBe((await state()).clients[1]?.secret);
  });

  it("keeps the file when the page's mapper fails, and a later run ends the work", async () => {
    await given({ failure: { command: "create clients/page-id", message: "broken" } });
    expect((await setUp()).code).toBe(2);
    const { clients } = await state();
    expect((await readFile(secretFile, "utf8")).trim()).toBe(clients[1]?.secret);
    await given({ clients });
    expect((await setUp()).code).toBe(0);
    expect((await state()).clients[0]?.protocolMappers).toHaveLength(1);
  });

  it.each([
    ["a failed sign-in", { failure: { command: "config", message: "Invalid user credentials" } }, "Invalid user credentials"],
    ["another realm", { realm: "else" }, "Resource not found"],
    ["a page that does not exist", { clients: [backend()] }, "canvas-web"],
    ["a failed look at the mappers", { clients: [page(), backend()], failure: { command: "get clients/page-id/protocol", message: "broken" } }, "broken"],
    ["a failed look at the backend", { clients: [page(), backend()], failure: { command: "get clients/backend-id -r", message: "broken" } }, "broken"],
    ["a failed look at the roles", { clients: [page(), backend()], failure: { command: "get users/", message: "broken" } }, "broken"],
  ])("stops on %s", async (_name, change, message) => {
    await given(change);
    const result = await setUp();
    expect(result.code).toBe(2);
    expect(result.stderr).toContain(message);
    expect(existsSync(secretFile)).toBe(false);
    expect(await writes()).toEqual([]);
  });

  it("asks for the administrator's password when the environment lacks it", async () => {
    const result = await run([...NAMES, "--check"], { KC_BOOTSTRAP_ADMIN_PASSWORD: undefined });
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("KC_BOOTSTRAP_ADMIN_PASSWORD");
    expect(await calls()).toEqual([]);
  });

  it.each([
    [[]],
    [NAMES.slice(2)],
    [NAMES.slice(0, 4)],
    [[...NAMES, "--realm"]],
    [[...NAMES, "--wrong"]],
    [["--realm", "../master", ...NAMES.slice(2)]],
    [[...NAMES, "--page", 'a"b']],
    [[...NAMES, "--backend", "a b"]],
    [[...NAMES, "--backend", "canvas-web"]],
    [[...NAMES, "--project", "-x"]],
    [[...NAMES, "--service", "a;b"]],
  ])("refuses the arguments %j before any call", async (args) => {
    const result = await run(args);
    expect(result.code).toBe(2);
    expect(result.stderr).not.toBe("");
    expect(await calls()).toEqual([]);
  });

  it("works in the container of the shared Keycloak by default", async () => {
    const result = await run([...NAMES, "--project", "other", "--service", "login", "--secret-file", secretFile], { KCADM: undefined });
    expect(result).toMatchObject({ code: 0, stderr: "" });
    expect((await state()).clients).toHaveLength(2);
    const docker = (await lines("docker")).map((line) => JSON.parse(line) as string[]);
    expect(docker.map((args) => args.slice(0, 7))).toEqual(Array(2).fill(["compose", "-p", "other", "exec", "-T", "login", "bash"]));
    await run([...NAMES, "--check"], { KCADM: undefined });
    expect(JSON.parse(String((await lines("docker")).at(-1)))).toEqual(expect.arrayContaining(["event-storming-server", "identity"]));
  });

  it("signs in as the administrator at the given address", async () => {
    await run([...NAMES, "--check"], { KC_BOOTSTRAP_ADMIN_USERNAME: "root", KEYCLOAK_URL: "http://127.0.0.1:9" });
    const [first, ...rest] = await calls();
    expect(first?.args).toEqual(expect.arrayContaining(["config", "credentials", "http://127.0.0.1:9", "master", "root"]));
    expect(rest.every((call) => call.signedIn)).toBe(true);
  });

  it("reads nothing from its own input", async () => {
    // A script that waits for input would hang in an unattended run.
    const child = spawn("bash", [SCRIPT, ...NAMES, "--secret-file", secretFile], { env: environment(), stdio: ["pipe", "ignore", "ignore"] });
    expect(await new Promise((resolve) => child.once("exit", resolve))).toBe(0);
  });
});
