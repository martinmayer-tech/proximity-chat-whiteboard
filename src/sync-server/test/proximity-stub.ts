import { randomBytes } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

export interface StubCall {
  method: string;
  path: string;
  authorization: string | undefined;
  type: string | undefined;
  body: string;
}

/** Answers one call. An `answer` that never ends the response stalls. */
export type StubAnswer = (response: ServerResponse, call: StubCall) => void;

/** One HTTP server that stands in for Keycloak's token endpoint, or for the proximity service. */
export interface Stub {
  url: string;
  calls: StubCall[];
  /** The answers of the next calls, in turn. Later calls get the usual answer. */
  next: StubAnswer[];
  close(): Promise<void>;
}

export const json = (status: number, body?: unknown): StubAnswer => (response) => {
  response.writeHead(status, body === undefined ? {} : { "Content-Type": "application/json" });
  response.end(body === undefined ? undefined : JSON.stringify(body));
};
export const stall: StubAnswer = () => undefined;
/** Holds an answer until the test lets it go. */
export function held(answer: StubAnswer): { answer: StubAnswer; release: () => void } {
  let release: () => void = () => undefined;
  const open = new Promise<void>((resolve) => (release = resolve));
  return { answer: (response, call) => void open.then(() => answer(response, call)), release: () => release() };
}

async function readAll(request: IncomingMessage): Promise<string> {
  let text = "";
  for await (const chunk of request) text += String(chunk);
  return text;
}

export async function startStub(usual: StubAnswer): Promise<Stub> {
  const calls: StubCall[] = [];
  const next: StubAnswer[] = [];
  const server = createServer((request, response) => {
    void readAll(request).then((body) => {
      const { authorization, "content-type": type } = request.headers;
      const call = { method: String(request.method), path: String(request.url), authorization, type, body };
      calls.push(call);
      (next.shift() ?? usual)(response, call);
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    calls,
    next,
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}

export interface ProximityStubs {
  keycloak: Stub;
  service: Stub;
  /** The settings of a client that talks to both. */
  settings: { url: string; tokenUrl: string; clientId: string; clientSecret: string };
  close(): Promise<void>;
}

/** Keycloak hands out `access-1`, `access-2`, and so on. The service hands out `pass-1`, `pass-2`, and so on. */
export async function startProximityStubs(expiresIn = 300): Promise<ProximityStubs> {
  let tokens = 0;
  let tickets = 0;
  const keycloak = await startStub((response, call) => json(200, { access_token: `access-${++tokens}`, expires_in: expiresIn })(response, call));
  const service = await startStub((response, call) =>
    call.method === "POST"
      ? json(201, { ticket: `pass-${++tickets}`, expiresAt: "2026-01-01T00:01:00.000Z", extra: 1 })(response, call)
      : json(204)(response, call),
  );
  return {
    keycloak,
    service,
    settings: { url: service.url, tokenUrl: `${keycloak.url}/token`, clientId: "backend", clientSecret: randomBytes(24).toString("base64url") },
    close: async () => {
      await keycloak.close();
      await service.close();
    },
  };
}
