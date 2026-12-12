import { loadEnv, type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { contentSecurityPolicy } from "./src/csp.ts";

/** Writes the Content-Security-Policy into the built page (ADR-0017). The dev server sends none. */
function contentSecurityPolicyTag(env: Record<string, string>): Plugin {
  const policy = contentSecurityPolicy({
    syncUrl: env.VITE_SYNC_URL || undefined,
    oidcAuthority: env.VITE_OIDC_AUTHORITY || undefined,
  });
  return {
    name: "content-security-policy",
    apply: "build",
    transformIndexHtml: () => [
      { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: policy }, injectTo: "head-prepend" },
    ],
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), contentSecurityPolicyTag(loadEnv(mode, process.cwd(), "VITE_"))],
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
}));
