import { parseIceServers } from "./voice.ts";

type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

const PATH = "/api/v1/turn-credentials";
/** A slow credential fetch must not hold voice join (ADR-0069). */
export const TURN_FETCH_TIMEOUT_MS = 5000;

/**
 * Returns a source of short-lived TURN servers from sync-server (ADR-0069).
 * The source gives null on any failure, so voice keeps the static servers.
 */
export function turnSource(
  base: string,
  accessToken: (() => Promise<string>) | undefined,
  fetchFn: FetchFn = (url, init) => fetch(url, init),
  timeoutMs = TURN_FETCH_TIMEOUT_MS,
): () => Promise<RTCIceServer[] | null> {
  return async () => {
    try {
      const headers: Record<string, string> = accessToken ? { Authorization: `Bearer ${await accessToken()}` } : {};
      const response = await fetchFn(`${base}${PATH}`, { headers, signal: AbortSignal.timeout(timeoutMs) });
      if (!response.ok) return null;
      const body = (await response.json()) as { iceServers?: unknown };
      const servers = parseIceServers(JSON.stringify(body.iceServers ?? null));
      return servers.length > 0 ? servers : null;
    } catch {
      return null;
    }
  };
}
