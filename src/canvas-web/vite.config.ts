import { loadEnv, type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { contentSecurityPolicy } from "./src/csp.ts";

/** Writes the Content-Security-Policy into the built page (ADR-0017). The dev server sends none. */
function contentSecurityPolicyTag(env: Record<string, string>): Plugin {
  const policy = contentSecurityPolicy({
    syncUrl: env.VITE_SYNC_URL || undefined,
    oidcAuthority: env.VITE_OIDC_AUTHORITY || undefined,
    proximityUrl: env.VITE_PROXIMITY_URL || undefined,
    livekitUrl: env.VITE_LIVEKIT_URL || undefined,
  });
  return {
    name: "content-security-policy",
    apply: "build",
    transformIndexHtml: () => [
      { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: policy }, injectTo: "head-prepend" },
    ],
  };
}

/**
 * Library chunks a release can leave cached (ADR-0021). PixiJS gets no group, so its renderers
 * stay in chunks that load on demand.
 */
const libraryChunks = [
  { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
  { name: "sync", test: /node_modules[\\/](yjs|y-indexeddb|y-protocols|lib0|@hocuspocus[\\/][^\\/]+)[\\/]/ },
  { name: "auth", test: /node_modules[\\/]oidc-client-ts[\\/]/ },
];

export default defineConfig(({ mode }) => ({
  plugins: [react(), contentSecurityPolicyTag(loadEnv(mode, process.cwd(), "VITE_"))],
  build: { rolldownOptions: { output: { codeSplitting: { groups: libraryChunks } } } },
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.ts", "src/hook-runtime.ts", "src/voice-chat-fake.ts"],
      reporter: ["text-summary", "json-summary"],
      thresholds: { lines: 76, branches: 70, functions: 71, statements: 74 },
    },
  },
}));
