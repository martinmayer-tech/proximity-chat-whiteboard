import { once } from "node:events";
import { createServer, type IncomingMessage } from "node:http";
import type { Socket } from "node:net";
import type { Duplex } from "node:stream";
import type { Logger } from "pino";
import { WebSocketServer, type WebSocket } from "ws";
import { clientOf, notFound, refuseUpgrade, targetOf } from "./http.ts";
import { createRoutes, spaceName } from "./routes.ts";
import { Refusal, type App, type Audio, type Spaces, type Tickets, type TokenCheck } from "./types.ts";

const MAX_FRAME_BYTES = 16 * 1024;

/** The live part, which owns each socket from its first frame to its end. */
export interface LiveSockets {
  accept(socket: WebSocket, space: string, origin: string | undefined): void;
  /** Closes every socket with 1012, and waits a short while for the clients. */
  close(): Promise<void>;
}

export interface ProximityServerOptions {
  port: number;
  host: string;
  apps: readonly App[];
  checkToken: TokenCheck;
  spaces: Spaces;
  live: LiveSockets;
  tickets: Tickets;
  audio?: Audio;
  logger: Logger;
  /** The most open sockets that sent no frame yet. */
  maxWaiting?: number;
  /** The most of them for one client address. */
  maxWaitingPerClient?: number;
  /** Whether a proxy in front adds the client address to X-Forwarded-For. */
  trustProxy?: boolean;
  backendPerMinute?: number;
  now?: () => number;
}

export interface ProximityServer {
  listen(): Promise<void>;
  /** Stops listening, closes every socket with 1012, and ends what is left. */
  close(): Promise<void>;
  /** The port in use. It differs from the setting when that is 0. */
  readonly port: number;
}

export function createProximityServer(options: ProximityServerOptions): ProximityServer {
  const { apps, live, maxWaiting = 1000, maxWaitingPerClient = 50, trustProxy = false } = options;
  const origins = new Set(apps.flatMap((app) => app.origins));
  const routes = createRoutes({ ...options, origins });
  const server = createServer(
    // A slow client can't hold a connection open with half a request.
    { headersTimeout: 10_000, requestTimeout: 15_000, connectionsCheckingInterval: 5_000 },
    (request, response) => void routes(request, response),
  );
  const sockets = new WebSocketServer({ noServer: true, maxPayload: MAX_FRAME_BYTES, perMessageDeflate: false });
  /** The sockets that sent no frame yet, with their clients. The live part ends each one that stays silent. */
  const waiting = new Map<WebSocket, string>();
  /** Every connection, because the HTTP server forgets those that asked for an upgrade. */
  const connections = new Set<Socket>();
  server.on("connection", (connection: Socket) => {
    connections.add(connection);
    connection.once("close", () => connections.delete(connection));
  });

  /** Refuses a client that would hold too many silent sockets, alone or with the others. */
  function checkWaiting(client: string): void {
    // A closing socket holds no place, so a client that never answers the close can't keep one.
    const clients = [...waiting].filter(([socket]) => socket.readyState === socket.OPEN).map(([, address]) => address);
    if (clients.length >= maxWaiting || clients.filter((address) => address === client).length >= maxWaitingPerClient) {
      throw new Refusal(429, "rate-limited");
    }
  }

  /** Gives the space that an upgrade asks for, or throws the refusal. */
  function checkUpgrade(request: IncomingMessage): string {
    const part = /^\/api\/v1\/spaces\/([^/]*)\/live$/.exec(targetOf(request).path)?.[1];
    const space = part === undefined ? undefined : spaceName(part);
    if (space === undefined) throw notFound();
    const { origin } = request.headers;
    // A client with no origin is no page, and its token still counts. The join checks the app's own origins.
    if (origin !== undefined && !origins.has(origin)) throw new Refusal(403, "origin-not-allowed");
    return space;
  }

  server.on("upgrade", (request: IncomingMessage, stream: Duplex, head: Buffer) => {
    // A client can reset at any time, and an error with no listener would stop the process.
    stream.on("error", () => stream.destroy());
    // The address goes once the connection ends, so this reads it first.
    const client = clientOf(request, trustProxy);
    let space: string;
    try {
      space = checkUpgrade(request);
      checkWaiting(client);
    } catch (err) {
      refuseUpgrade(stream, err as Refusal);
      return;
    }
    sockets.handleUpgrade(request, stream, head, (socket) => {
      waiting.set(socket, client);
      const settle = () => waiting.delete(socket);
      socket.once("message", settle);
      socket.once("close", settle);
      // `ws` closes the socket after an error, such as a frame past the limit.
      socket.on("error", settle);
      live.accept(socket, space, request.headers.origin);
    });
  });

  return {
    async listen() {
      server.listen(options.port, options.host);
      await once(server, "listening");
    },
    async close() {
      const closed = once(server, "close");
      server.close();
      await live.close();
      // The live part gave each client time to answer the close, so whatever is left ends here.
      for (const connection of connections) connection.destroy();
      await closed;
    },
    get port() {
      const address = server.address();
      if (address === null || typeof address === "string") throw new Error("the server is not listening");
      return address.port;
    },
  };
}
