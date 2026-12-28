import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { packageSdk } from "../scripts/package.ts";

/** A small app outside this workspace. npm fetches its tools and LiveKit, so this check needs the registry. */
const app = mkdtempSync(join(tmpdir(), "sdk-outside-app-"));

const PAGE = `import { ChatError, distanceBetween, joinSpace, type Chat, type ChatErrorCode, type Person, type Point } from "proximity-client";

let chat: Chat | undefined;
async function open(): Promise<void> {
  chat = await joinSpace({ url: "https://chat.example.com", space: "floor-2", accessToken: () => "", ticket: async () => "", position: { x: 1, y: 2 } });
  chat.on("people", (people: readonly Person[]) => {
    const point: Point | null = people[0]?.position ?? null;
    document.title = String(distanceBetween(point, { x: 0, y: 0 }));
  });
  chat.move({ x: 3, y: 4 });
  // @ts-expect-error -- a point needs both numbers
  chat.move({ x: 3 });
}
async function talk(): Promise<ChatErrorCode | undefined> {
  try {
    await chat?.joinVoice({ muted: true });
  } catch (error) {
    if (error instanceof ChatError) return error.code;
  }
  return undefined;
}
document.addEventListener("click", () => void open().then(talk));
`;

const settings = (module: string, moduleResolution: string) =>
  JSON.stringify({
    // The check reads the declarations of every package too, as the strictest app would.
    compilerOptions: { target: "ES2022", module, moduleResolution, lib: ["ES2022", "DOM", "DOM.Iterable"], types: [], strict: true, skipLibCheck: false, noEmit: true, isolatedModules: true, verbatimModuleSyntax: true },
    include: ["main.ts"],
  });

const write = (name: string, text: string) => writeFileSync(join(app, name), text);
const run = (program: string, ...args: string[]) => execFileSync(program, args, { cwd: app, encoding: "utf8", stdio: "pipe", env: { ...process.env, NODE_ENV: "" } });

beforeAll(async () => {
  const file = await packageSdk(join(app, "packed"));
  cpSync(file, join(app, basename(file)));
  write("package.json", JSON.stringify({ name: "outside-app", private: true, type: "module", dependencies: { "proximity-client": `file:${basename(file)}` }, devDependencies: { typescript: "6.0.3", vite: "8.4.2" } }));
  write("index.html", '<!doctype html><title>App</title><script type="module" src="/main.ts"></script>');
  write("main.ts", PAGE);
  write("tsconfig.json", settings("ESNext", "Bundler"));
  write("tsconfig.node.json", settings("NodeNext", "NodeNext"));
  run("npm", "install", "--no-audit", "--no-fund", "--prefer-offline");
}, 180_000);
afterAll(() => rmSync(app, { recursive: true, force: true }));

describe("req-001-outside-app: another repository uses the file", () => {
  it("AC-2: npm installs the file as a real folder, with LiveKit beside it", () => {
    expect(readdirSync(join(app, "node_modules/proximity-client")).sort()).toEqual(expect.arrayContaining(["README.md", "dist", "package.json"]));
    expect(readdirSync(join(app, "node_modules"))).toContain("livekit-client");
    expect(readdirSync(join(app, "node_modules"))).not.toContain("proximity-model");
  });

  it.each(["tsconfig.json", "tsconfig.node.json"])("AC-2: the public API type-checks under strict with %s", { timeout: 60_000 }, (config) => {
    expect(run("npx", "tsc", "-p", config)).toBe("");
  });

  it("AC-3: the page loads no LiveKit code before a voice join", { timeout: 60_000 }, () => {
    run("npx", "vite", "build");
    const assets = join(app, "dist/assets");
    const chunks = readdirSync(assets).filter((name) => name.endsWith(".js"));
    const html = readFileSync(join(app, "dist/index.html"), "utf8");
    const first = chunks.filter((name) => html.includes(name));
    expect(first).toHaveLength(1);
    const code = readFileSync(join(assets, first[0]!), "utf8");
    // LiveKit names its log and its protocol. The page's own chunk names only the file to fetch.
    expect(code).toContain("joinVoice");
    expect(code).not.toContain("SignalRequest");
    expect(statSync(join(assets, first[0]!)).size).toBeLessThan(60_000);
    const rest = chunks.filter((name) => !first.includes(name));
    expect(rest.some((name) => readFileSync(join(assets, name), "utf8").includes("SignalRequest"))).toBe(true);
    // No static import may pull that chunk in with the page.
    expect(code).not.toMatch(/\bimport\s*(?:["'`]|[\w{*][^;()]*from)/);
    console.log(chunks.map((name) => `${name} ${statSync(join(assets, name)).size}`).join("\n"));
  });
});
