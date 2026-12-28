/** A build value, with a blank one read as unset. A blank Docker build argument arrives as "" (ADR-0035). */
function setting(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/** `VITE_SYNC_URL`, or port 1234 on the page's own host. */
export function syncUrlFrom(value: string | undefined, hostname: string): string {
  return setting(value) ?? `ws://${hostname}:1234`;
}

/** `VITE_OIDC_CLIENT_ID`, or `canvas-web`. */
export function clientIdFrom(value: string | undefined): string {
  return setting(value) ?? "canvas-web";
}

/** `VITE_PROXIMITY_URL`, or `undefined` for a page without voice. It has no default, so no page calls an unknown host (ADR-0103). */
export function proximityUrlFrom(value: string | undefined): string | undefined {
  return setting(value);
}
