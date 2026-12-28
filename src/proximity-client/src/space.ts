import type { Distances, Person, Point, ServerFrame, SpaceMessage } from "proximity-model";

type Welcome = Extract<ServerFrame, { type: "welcome" }>;

/** The most messages that a page keeps. The service keeps fewer by default, and a page can stay open for days. */
export const MESSAGE_LIMIT = 1000;

/** The people and messages of the space, as this page knows them. Each change makes a new array, so a view can compare. */
export class SpaceState {
  people: readonly Person[] = [];
  messages: readonly SpaceMessage[] = [];
  // The constructor sets these four through `enter`.
  distances!: Distances;
  nearest!: number;
  maxLength!: number;
  private peerId!: string;
  /** The page knows its own place before the service does. */
  private position: Point | null;

  constructor(welcome: Welcome, position: Point | null) {
    this.position = position;
    this.enter(welcome);
  }

  /** Replaces everything after a join. Gives the messages that arrived while the page was away. */
  enter(welcome: Welcome): SpaceMessage[] {
    const known = new Set(this.messages.map(({ id }) => id));
    this.peerId = welcome.peerId;
    this.distances = welcome.distances;
    this.nearest = welcome.nearest;
    this.maxLength = welcome.maxLength;
    this.people = welcome.people.map((person) => this.own(person));
    this.messages = welcome.messages;
    return welcome.messages.filter(({ id }) => !known.has(id));
  }

  get me(): Person {
    const found = this.people.find(({ peerId }) => peerId === this.peerId);
    // The service lists this person, and this class never drops that entry.
    return found ?? { peerId: this.peerId, userId: "", name: "", position: this.position, voice: "off" };
  }

  move(position: Point): void {
    this.position = position;
    this.people = this.people.map((person) => this.own(person));
  }

  put(person: Person): void {
    const entry = this.own(person);
    const known = this.people.some(({ peerId }) => peerId === person.peerId);
    this.people = known ? this.people.map((old) => (old.peerId === person.peerId ? entry : old)) : [...this.people, entry];
  }

  remove(peerId: string): void {
    if (peerId !== this.peerId) this.people = this.people.filter((person) => person.peerId !== peerId);
  }

  shift(moves: { peerId: string; position: Point }[]): void {
    const places = new Map(moves.map(({ peerId, position }) => [peerId, position]));
    this.people = this.people.map((person) => {
      const position = places.get(person.peerId);
      return position ? this.own({ ...person, position }) : person;
    });
  }

  /** False for a message that the page already holds. */
  add(message: SpaceMessage): boolean {
    if (this.messages.some(({ id }) => id === message.id)) return false;
    this.messages = [...this.messages, message].slice(-MESSAGE_LIMIT);
    return true;
  }

  /** The service echoes an older place of this person, so the page's own value wins. */
  private own(person: Person): Person {
    return person.peerId === this.peerId && this.position ? { ...person, position: this.position } : person;
  }
}
