import { Server } from "@hocuspocus/server";
import type { Logger } from "pino";
import pino from "pino";

const BOARD_NAME_PATTERN = /^board:[a-z0-9-]{1,64}$/;
const LOG_NAME_LIMIT = 70;
const HEALTH_PATH = "/healthz";

export interface SyncServerOptions {
  port: number;
  logger?: Logger;
}

export interface SyncServer {
  readonly port: number;
  listen(): Promise<void>;
  destroy(): Promise<void>;
}

export function createSyncServer(options: SyncServerOptions): SyncServer {
  const logger = options.logger ?? pino();
  const hocuspocus = new Server({
    port: options.port,
    address: "0.0.0.0",
    quiet: true,
    stopOnSignals: false,
    async onRequest({ request, response }) {
      if (request.method === "GET" && request.url?.split("?")[0] === HEALTH_PATH) {
        response.writeHead(200, { "Content-Type": "text/plain" });
        response.end("ok");
        // Hocuspocus treats a falsy rejection as "response sent".
        throw undefined;
      }
    },
    async onAuthenticate({ documentName }) {
      if (!BOARD_NAME_PATTERN.test(documentName)) {
        logger.warn({ documentName: documentName.slice(0, LOG_NAME_LIMIT) }, "refused");
        throw { reason: "invalid-board-name" };
      }
    },
    async connected({ documentName, socketId }) {
      logger.info({ documentName, socketId }, "connect");
    },
    async onDisconnect({ documentName, socketId, clientsCount }) {
      logger.info({ documentName, socketId, clientsCount }, "disconnect");
    },
  });

  return {
    get port() {
      return hocuspocus.address.port;
    },
    async listen() {
      await hocuspocus.listen();
    },
    async destroy() {
      await hocuspocus.destroy();
    },
  };
}
