// The module file has no types beside it. tsconfig.json maps the package name to its folder, which has them.
declare module "*/@playwright/test/index.mjs" {
  export * from "@playwright/test";
}
