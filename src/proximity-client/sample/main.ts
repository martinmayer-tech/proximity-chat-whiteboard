/** A small app on the SDK. It shows the calls that a real app makes, with no framework. */
import { ChatError, joinSpace, type Chat } from "../src/index.ts";

const element = <T extends Element>(id: string): T => document.getElementById(id) as unknown as T;
const joinForm = element<HTMLFormElement>("join");
const sayForm = element<HTMLFormElement>("say");
const room = element<HTMLElement>("room");
const floor = element<SVGSVGElement>("floor");
const dots = element<SVGGElement>("people");
const enter = element<HTMLButtonElement>("enter");
const talk = element<HTMLButtonElement>("talk");
const mute = element<HTMLButtonElement>("mute");
const leaveVoice = element<HTMLButtonElement>("leave-voice");
const hearing = element<HTMLElement>("hearing");
const messages = element<HTMLOListElement>("messages");
const statusLine = element<HTMLElement>("status");

let chat: Chat | null = null;

const say = (text: string): void => void (statusLine.textContent = text);
const report = (error: unknown): void => say(error instanceof ChatError ? `Problem: ${error.code}` : String(error));

function field(form: HTMLFormElement, name: string): HTMLInputElement {
  return form.elements.namedItem(name) as HTMLInputElement;
}

function svg(name: string, attributes: Record<string, string>): SVGElement {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function drawPeople({ people, me, speaking }: Chat): void {
  dots.replaceChildren(
    ...people.flatMap((person) => {
      if (!person.position) return [];
      const { x, y } = person.position;
      const own = person.peerId === me.peerId;
      const dot = svg("g", { transform: `translate(${x} ${y})`, "data-person": person.userId, "data-voice": person.voice, ...(own ? { "data-me": "" } : {}), ...(speaking.includes(person.peerId) ? { "data-speaking": "" } : {}) });
      const label = svg("text", { y: "-45" });
      // Names come from other people, so they go in as text and never as HTML.
      label.textContent = person.name;
      dot.append(svg("circle", { r: "28" }), label);
      return [dot];
    }),
  );
}

function showMessages(space: Chat): void {
  messages.replaceChildren(
    ...space.messages.map(({ from, text }) => {
      const item = document.createElement("li");
      item.textContent = `${from.name}: ${text}`;
      return item;
    }),
  );
}

function showVoice(space: Chat): void {
  const { status, muted, available } = space.voice;
  talk.hidden = status !== "off" && !muted;
  talk.textContent = status === "off" ? "Talk" : "Unmute";
  talk.disabled = !available || status === "joining";
  mute.hidden = status === "off" || muted;
  leaveVoice.hidden = status === "off";
}

function show(space: Chat): void {
  chat = space;
  // Only the browser tests build the page with this flag.
  if (import.meta.env.VITE_DEBUG === "1") Object.assign(window, { chat: space });
  joinForm.hidden = true;
  room.hidden = false;
  say("In the space");
  drawPeople(space);
  showMessages(space);
  showVoice(space);
  space.on("people", () => drawPeople(space));
  space.on("speaking", () => drawPeople(space));
  space.on("message", () => showMessages(space));
  space.on("voice", () => showVoice(space));
  space.on("hearing", (peers) => void (hearing.textContent = peers.length ? `You hear ${peers.length}` : ""));
  space.on("error", report);
  space.on("status", (status) => {
    if (status === "connected") say("In the space");
    if (status === "reconnecting") say("Connection lost. Joining again.");
    if (status !== "closed") return;
    say("You left the space");
    chat = null;
    joinForm.hidden = false;
    room.hidden = true;
  });
}

joinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  // A real app returns a fresh token and ticket from each call. This page only knows what the form holds.
  const ticket = field(joinForm, "ticket").value.trim();
  say("Joining");
  // A second click would join twice, as two connections of one person.
  enter.disabled = true;
  joinSpace({
    url: field(joinForm, "url").value,
    space: field(joinForm, "space").value,
    accessToken: () => field(joinForm, "accessToken").value.trim(),
    ...(ticket ? { ticket: () => ticket } : {}),
    position: { x: 1000, y: 600 },
    debug: import.meta.env.VITE_DEBUG === "1",
  })
    .then(show, report)
    .finally(() => (enter.disabled = false));
});

floor.addEventListener("click", ({ clientX, clientY }) => {
  const matrix = floor.getScreenCTM();
  if (!matrix) return;
  const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  chat?.move({ x: Math.round(x), y: Math.round(y) });
});

talk.addEventListener("click", () => void chat?.unmute().catch(report));
mute.addEventListener("click", () => chat?.mute());
leaveVoice.addEventListener("click", () => chat?.leaveVoice());
element("leave").addEventListener("click", () => void chat?.leave());

sayForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = field(sayForm, "text");
  chat?.send(input.value).then(() => void (input.value = ""), report);
});
