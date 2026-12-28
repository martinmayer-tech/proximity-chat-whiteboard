import { createServer, type IncomingHttpHeaders, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export interface TwirpCall {
  method: string;
  body: Record<string, unknown>;
  headers: IncomingHttpHeaders;
}

/** A reply, or `hang` for a server that never answers. */
export type TwirpReply = { status: number; body: string; type?: string } | "hang";

/** A local HTTP server that takes LiveKit's room calls and records them. */
export class TwirpStub {
  readonly calls: TwirpCall[] = [];
  /** Replies by method name. A method with no entry succeeds. */
  readonly replies = new Map<string, TwirpReply>();
  private readonly server: Server;

  constructor() {
    this.server = createServer((request, response) => {
      const chunks: Buffer[] = [];
      request.on("data", (chunk: Buffer) => chunks.push(chunk));
      request.on("end", () => {
        const method = request.url?.replace("/twirp/livekit.RoomService/", "") ?? "";
        const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>;
        this.calls.push({ method, body, headers: request.headers });
        const reply = this.replies.get(method) ?? { status: 200, body: "{}" };
        if (reply === "hang") return;
        response.writeHead(reply.status, { "content-type": reply.type ?? "application/json" });
        response.end(reply.body);
      });
    });
  }

  async start(): Promise<string> {
    await new Promise<void>((resolve) => this.server.listen(0, "127.0.0.1", resolve));
    return `http://127.0.0.1:${(this.server.address() as AddressInfo).port}`;
  }

  async stop(): Promise<void> {
    this.server.closeAllConnections();
    await new Promise((resolve) => this.server.close(resolve));
  }
}
