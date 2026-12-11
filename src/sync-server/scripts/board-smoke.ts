// Compose smoke check for durable boards (REQ-003).
// `write` adds one note to board:smoke. `read` exits 0 only if that note is present.
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes } from "board-model";
import WebSocket from "ws";
import * as Y from "yjs";

const mode = process.argv[2];
const url = process.env.SYNC_URL ?? "ws://127.0.0.1:1234";
const TEXT = "survives restart";

const websocket = new HocuspocusProviderWebsocket({ url, WebSocketPolyfill: WebSocket });
const doc = new Y.Doc();
const provider = new HocuspocusProvider({ name: "board:smoke", document: doc, websocketProvider: websocket });
provider.attach();

async function waitFor(check: () => boolean, timeoutMs: number): Promise<boolean> {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > timeoutMs) return false;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return true;
}

let ok = await waitFor(() => provider.synced, 10_000);
if (ok && mode === "write") {
  createNote(doc, { x: 0, y: 0, text: TEXT });
  ok = await waitFor(() => provider.unsyncedChanges === 0, 10_000);
} else if (ok && mode === "read") {
  ok = listNotes(doc).some((note) => note.text === TEXT);
} else {
  ok = false;
}
process.stdout.write(`board-smoke ${mode}: ${ok ? "ok" : "failed"}\n`);
provider.destroy();
websocket.destroy();
process.exit(ok ? 0 : 1);
