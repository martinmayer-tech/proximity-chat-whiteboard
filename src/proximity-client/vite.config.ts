import { defineConfig } from "vite";

/** Serves and builds the sample page. The SDK itself ships as source, and the app's bundler takes it from there. */
export default defineConfig({
  root: "sample",
  server: { host: "127.0.0.1", port: 5190, strictPort: true },
  preview: { host: "127.0.0.1", port: 5190, strictPort: true },
});
