import { apiBaseFrom } from "./agent-tokens.ts";

/** Build-time settings the policy depends on (ADR-0017). */
export interface PolicyInput {
  /** `VITE_SYNC_URL`. Without it, the page connects to port 1234 on its own host. */
  syncUrl?: string;
  /** `VITE_OIDC_AUTHORITY`. Without it, the page has no sign-in. */
  oidcAuthority?: string;
}

/** The sync fallback in `sync.ts` is `ws://{host}:1234`, so any host on that port. The token panel calls it over HTTP (ADR-0061). */
const SYNC_FALLBACK = ["ws://*:1234", "wss://*:1234", "http://*:1234", "https://*:1234"];

/**
 * Returns the Content-Security-Policy for the built page.
 * Scripts and styles come from the page's own origin only, and no source may use eval.
 */
export function contentSecurityPolicy({ syncUrl, oidcAuthority }: PolicyInput): string {
  const sync = syncUrl ? [new URL(syncUrl).origin, apiBaseFrom(syncUrl)] : SYNC_FALLBACK;
  const signIn = oidcAuthority ? [new URL(oidcAuthority).origin] : [];
  const policy: [string, string[]][] = [
    ["default-src", ["'self'"]],
    ["script-src", ["'self'"]],
    ["style-src", ["'self'"]],
    ["img-src", ["'self'"]],
    ["worker-src", ["'self'"]],
    ["connect-src", ["'self'", ...sync, ...signIn]],
    // Silent renewal ends its iframe on the page's own origin (ADR-0050).
    ["frame-src", signIn.length ? ["'self'", ...signIn] : ["'none'"]],
    ["form-action", ["'self'", ...signIn]],
    ["object-src", ["'none'"]],
    ["base-uri", ["'self'"]],
  ];
  return policy.map(([name, sources]) => `${name} ${sources.join(" ")}`).join("; ");
}
