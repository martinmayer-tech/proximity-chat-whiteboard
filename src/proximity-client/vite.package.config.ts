import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

/** Builds the SDK for apps in other repositories (ADR-0106). The workspace itself keeps using the source. */
export default defineConfig({
  // The sample page and its settings stay out of the package.
  root: fileURLToPath(new URL(".", import.meta.url)),
  publicDir: false,
  build: {
    target: "es2022",
    minify: false,
    sourcemap: true,
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "index" },
    // The app installs LiveKit itself, so its bundler splits off the chunk that loads on the first voice join.
    rolldownOptions: {
      external: ["livekit-client"],
      // The map names each source by its component, so a build in another folder gives the same file.
      output: { sourcemapPathTransform: (path) => path.replace(/^.*\/(?=proximity-(?:client|model)\/src\/)/, "") },
    },
  },
});
