import { readPresence, type Cursor } from "board-model";
import { worldToScreen, type Camera, type Point } from "./camera.ts";

/** At most one cursor update per 50 ms, so 20 per second (NFR-002). */
export const SEND_INTERVAL_MS = 50;

export interface CursorThrottle {
  /** Queues a cursor. A `null` cursor goes out at once and drops a pending move. */
  push(cursor: Cursor | null): void;
  cancel(): void;
}

/** Sends the first move at once, then at most one move per interval. The last move always goes out. */
export function createCursorThrottle(send: (cursor: Cursor | null) => void, intervalMs = SEND_INTERVAL_MS): CursorThrottle {
  let pending: Cursor | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tick = () => {
    timer = undefined;
    if (pending === undefined) return;
    send(pending);
    pending = undefined;
    timer = setTimeout(tick, intervalMs);
  };
  return {
    push(cursor) {
      if (cursor === null) {
        pending = undefined;
        send(null);
        return;
      }
      pending = cursor;
      if (timer === undefined) tick();
    },
    cancel() {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      pending = undefined;
    },
  };
}

export interface RemoteCursor {
  clientId: number;
  name: string;
  colour: string;
  x: number;
  y: number;
  screen: Point;
  /** Voice state of the peer, so the label can mark a muted voice. */
  voice: "off" | "on" | "muted";
}

/** Lists the drawable cursors of other clients, with their screen points and voice marks. Skips bad states. */
export function remoteCursors(
  states: Map<number, unknown>,
  ownClientId: number,
  camera: Camera,
  voiceOf: (userId: string) => RemoteCursor["voice"] = () => "off",
): RemoteCursor[] {
  const list: RemoteCursor[] = [];
  for (const [clientId, state] of states) {
    if (clientId === ownClientId) continue;
    const presence = readPresence(state);
    if (!presence?.cursor) continue;
    const { x, y } = presence.cursor;
    list.push({ clientId, name: presence.user.name, colour: presence.user.colour, x, y, screen: worldToScreen(camera, { x, y }), voice: voiceOf(presence.user.id) });
  }
  return list;
}

const ARROW_PATH = "M0 0 L0 16 L4.5 12 L8 19 L10.5 18 L7 11 L13 11 Z";

/** Draws remote cursors as DOM elements in the board overlay. Names render as text only. */
export class CursorLayer {
  private readonly elements = new Map<number, HTMLDivElement>();

  constructor(private readonly overlay: HTMLElement) {}

  render(cursors: RemoteCursor[]): void {
    const live = new Set<number>();
    for (const cursor of cursors) {
      live.add(cursor.clientId);
      const element = this.elements.get(cursor.clientId) ?? this.create(cursor.clientId);
      const label = element.querySelector("span") as HTMLSpanElement;
      if (label.textContent !== cursor.name) label.textContent = cursor.name;
      element.style.setProperty("--cursor-colour", cursor.colour);
      element.dataset["voice"] = cursor.voice;
      element.style.transform = `translate(${cursor.screen.x}px, ${cursor.screen.y}px)`;
    }
    for (const [clientId, element] of this.elements) {
      if (live.has(clientId)) continue;
      element.remove();
      this.elements.delete(clientId);
    }
  }

  destroy(): void {
    for (const element of this.elements.values()) element.remove();
    this.elements.clear();
  }

  private create(clientId: number): HTMLDivElement {
    const element = document.createElement("div");
    element.className = "remote-cursor";
    element.dataset["testid"] = "remote-cursor";
    const svgNs = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNs, "svg");
    svg.setAttribute("width", "14");
    svg.setAttribute("height", "20");
    svg.setAttribute("viewBox", "0 0 14 20");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svgNs, "path");
    path.setAttribute("d", ARROW_PATH);
    svg.append(path);
    const label = document.createElement("span");
    element.append(svg, label);
    this.overlay.append(element);
    this.elements.set(clientId, element);
    return element;
  }
}
