import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type Project = { name?: string; testMatch?: string | string[]; use?: { browserName?: string } };

async function projectsOf(path: string): Promise<Project[]> {
  process.env["PW_CROSS"] = "1";
  const config = (await import(`${path}?cross=${Date.now()}`)) as { default: { projects?: Project[] } };
  delete process.env["PW_CROSS"];
  return config.default.projects ?? [];
}

describe("REQ-001 cross-browser projects", () => {
  it("AC-1 both configs carry Firefox and WebKit projects for the voice and sign-in specs", async () => {
    for (const path of ["../playwright.config.ts", "../playwright.auth.config.ts"]) {
      const projects = await projectsOf(path);
      const names = projects.map((p) => p.name);
      expect(names).toEqual(expect.arrayContaining(["chromium", "firefox", "webkit"]));
      for (const name of ["firefox", "webkit"]) {
        const project = projects.find((p) => p.name === name);
        expect(project?.use?.browserName).toBe(name);
        expect([project?.testMatch].flat().join(" ")).toMatch(/voice/);
      }
    }
  });

  it("AC-2 CI runs a cross-browser job in Firefox and WebKit", () => {
    const workflow = readFileSync(new URL("../../../.github/workflows/app-ci.yml", import.meta.url), "utf8");
    const job = workflow.slice(workflow.indexOf("\n  cross-browser:"));
    expect(job.length).toBeGreaterThan(20);
    expect(job).toContain("playwright install --with-deps firefox webkit");
    expect(job).toContain("--project=firefox --project=webkit");
    expect(job).toContain("playwright.auth.config.ts");
  });
});

describe("req-001-browser-voice-load: the voice load spec runs alone", () => {
  it("runs in its own project after the chromium project, which skips it", async () => {
    const projects = (await projectsOf("../playwright.config.ts")) as Array<Project & { testIgnore?: string; dependencies?: string[] }>;
    const chromium = projects.find((p) => p.name === "chromium");
    const load = projects.find((p) => p.name === "chromium-voice-load");
    expect(chromium?.testIgnore).toMatch(/browser-voice-load/);
    expect(load?.testMatch).toMatch(/browser-voice-load/);
    expect(load?.dependencies).toEqual(["chromium"]);
  });
});
