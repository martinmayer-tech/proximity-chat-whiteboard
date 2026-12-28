import { defineConfig } from "vitest/config";

/** Installs the package in an app outside the workspace. It needs the npm registry, so the unit run leaves it out. */
export default defineConfig({ test: { include: ["package-check/**/*.test.ts"], environment: "node" } });
