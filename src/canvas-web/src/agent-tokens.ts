/** One agent token record, as `GET /api/v1/agent-tokens` lists it. No record holds a token. */
export interface AgentTokenRecord {
  id: string;
  name: string;
  boards: string[];
  access: "read" | "write";
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export interface AgentTokenRequest {
  name: string;
  boards: string[];
  access: "read" | "write";
  expiresInDays: number;
}

/** A refusal from a route under `/api/v1`, named by the server's error code. */
export class TokenApiError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = "TokenApiError";
  }
}

export type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

const PATH = "/api/v1/agent-tokens";

/** The token routes share the sync server's origin, reached over HTTP rather than WebSocket (ADR-0061). */
export function apiBaseFrom(syncUrl: string): string {
  const url = new URL(syncUrl);
  url.protocol = url.protocol === "wss:" ? "https:" : "http:";
  return url.origin;
}

async function refusal(response: Response): Promise<TokenApiError> {
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
  return new TokenApiError(typeof body?.error === "string" ? body.error : `http-${response.status}`);
}

const browserFetch: FetchFn = (url, init) => fetch(url, init);

/** Builds a call to the `sync-server` routes with the person's sign-in token. A refusal throws TokenApiError. */
export function createApiCall(base: string, accessToken: () => Promise<string>, fetchFn: FetchFn = browserFetch) {
  return async (path: string, method: string, body?: unknown): Promise<Response> => {
    const headers: Record<string, string> = { Authorization: `Bearer ${await accessToken()}` };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetchFn(`${base}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    if (!response.ok) throw await refusal(response);
    return response;
  };
}

/** Calls the agent token routes with the person's sign-in token. */
export function createTokenClient(base: string, accessToken: () => Promise<string>, fetchFn?: FetchFn) {
  const call = createApiCall(base, accessToken, fetchFn);
  return {
    async list(): Promise<AgentTokenRecord[]> {
      return ((await (await call(PATH, "GET")).json()) as { tokens: AgentTokenRecord[] }).tokens;
    },
    async issue(request: AgentTokenRequest): Promise<AgentTokenRecord & { token: string }> {
      return (await (await call(PATH, "POST", request)).json()) as AgentTokenRecord & { token: string };
    },
    async revoke(id: string): Promise<void> {
      await call(`${PATH}/${encodeURIComponent(id)}`, "DELETE");
    },
  };
}

export type TokenClient = ReturnType<typeof createTokenClient>;
