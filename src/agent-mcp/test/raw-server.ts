import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

export interface RawServer {
  base: string;
  /** The paths each request asked for, in order. */
  paths: string[];
  close(): Promise<void>;
}

/** Starts a local HTTP server that answers each request through `handle`. */
export async function rawServer(handle: (request: IncomingMessage, response: ServerResponse) => void): Promise<RawServer> {
  const paths: string[] = [];
  const server: Server = createServer((request, response) => {
    paths.push(request.url ?? "");
    handle(request, response);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    base: `http://127.0.0.1:${port}`,
    paths,
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}

/** Awaits a call that must fail, and returns its error. */
export async function failure(call: Promise<unknown>): Promise<{ code?: string; status?: number }> {
  try {
    await call;
  } catch (error) {
    return error as { code?: string; status?: number };
  }
  throw new Error("the call succeeded");
}
