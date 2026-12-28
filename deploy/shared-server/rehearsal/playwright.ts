// This folder is no package, so it borrows Playwright from proximity-client. `visitors.ts` there loads the same copy.
export { defineConfig, expect, test } from "../../../src/proximity-client/node_modules/@playwright/test/index.mjs";
export type { Browser, Page } from "@playwright/test";
