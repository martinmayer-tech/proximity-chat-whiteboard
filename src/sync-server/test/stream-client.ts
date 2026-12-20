import type { Note } from "board-model";
import WebSocket from "ws";
import type { AgentHarness } from "./agent-harness.ts";

/** An agent event stream client for tests. The promises carry the outcome of the upgrade and the close. */
export interface StreamClient {
  socket: WebSocket;
  messages: { type: string; notes: Note[] }[];
  opened: Promise<void>;
  closed: Promise<{ code: number; reason: string }>;
}

export function openStream(h: AgentHarness, token: string, board = "alpha"): StreamClient {
  const socket = new WebSocket(`ws://127.0.0.1:${h.server.port}/api/v1/boards/${board}/events`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  // A refused upgrade or a close after a bad frame also emits an error.
  socket.on("error", () => undefined);
  const messages: StreamClient["messages"] = [];
  socket.on("message", (data) => messages.push(JSON.parse((data as Buffer).toString("utf8")) as StreamClient["messages"][number]));
  return {
    socket,
    messages,
    opened: new Promise((resolve, reject) => {
      socket.once("open", () => resolve());
      socket.once("unexpected-response", (_request, response) => {
        let body = "";
        response.on("data", (chunk: Buffer) => (body += String(chunk)));
        response.on("end", () => reject(new Error(`${response.statusCode} ${body}`)));
      });
    }),
    closed: new Promise((resolve) => socket.once("close", (code, reason) => resolve({ code, reason: String(reason) }))),
  };
}
