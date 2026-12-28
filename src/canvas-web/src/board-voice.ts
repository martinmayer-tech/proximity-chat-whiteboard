import { visibleName } from "board-model";
import type { Chat, ChatError, JoinOptions, Person, Point, VoiceInfo } from "proximity-client";
import { failureCode, isFinal, NEEDS_SIGN_IN, NO_SERVICE, noticeFor, OUT_OF_REACH, type VoiceNotice } from "./voice-notices.ts";
import { VoicePosition } from "./voice-position.ts";

/** The SDK gives up a first join by itself, so the page starts it again after these waits (ADR-0103). */
const FIRST_WAIT_MS = 5000;
const LONGEST_WAIT_MS = 60_000;
/** A visit of this length counts as healthy, so the next failure starts with the first wait. */
const HEALTHY_MS = 60_000;

/** One person in voice, over all of their tabs. */
export interface VoicePerson {
  userId: string;
  name: string;
  muted: boolean;
}

/** What the page shows of voice. The object stays the same until one of its values changes. */
export interface VoiceView {
  status: VoiceInfo["status"];
  muted: boolean;
  /** Whether a person can use voice here at all. */
  offered: boolean;
  /** Whether a click on Join voice can do something now. */
  ready: boolean;
  notice: VoiceNotice | null;
  /** The other people in voice, sorted by name. */
  people: readonly VoicePerson[];
}

export interface VoiceOptions {
  /** The address of the voice service, or `undefined` for a build without one. */
  url: string | undefined;
  space: string;
  /** `undefined` with sign-in off. The service lets in signed-in people only. */
  auth: { accessToken: () => string | Promise<string>; ticket: () => string | Promise<string>; userId: string } | undefined;
  /** Adds the measurements that the test hook reads. */
  debug: boolean;
}

export interface VoiceParts {
  joinSpace: (options: JoinOptions) => Promise<Chat>;
  /** From 0 up to 1. */
  random: () => number;
}

/** One entry per person. Any tab that others can hear makes the person unmuted. */
function speakers(people: readonly Person[]): VoicePerson[] {
  const byUser = new Map<string, VoicePerson>();
  for (const { userId, name, voice } of people) {
    if (voice === "off") continue;
    const muted = voice === "muted" && (byUser.get(userId)?.muted ?? true);
    byUser.set(userId, { userId, name: visibleName(name), muted });
  }
  return [...byUser.values()].sort((a, b) => a.name.localeCompare(b.name) || (a.userId < b.userId ? -1 : 1));
}

/** Runs voice for one open board. It outlives a rebuild of the board, so a history reset keeps the call (ADR-0103). */
export class BoardVoice {
  view: VoiceView;
  /** The space that the page is in now. */
  chat: Chat | null = null;
  readonly position: VoicePosition;
  private readonly options: VoiceOptions;
  private readonly parts: VoiceParts;
  private readonly listeners = new Set<() => void>();
  private readonly abort = new AbortController();
  /** Everyone in voice, this person included, for the marks on cursors. */
  private speakers: VoicePerson[] = [];
  private key = "";
  private notice: VoiceNotice | null = null;
  /** True once no later try can work. */
  private over = false;
  private connecting: Promise<Chat | null> | null = null;
  /** The click that waits for voice. A leave or a newer click replaces it. */
  private click: object | null = null;
  private failures = 0;
  private enteredAt = 0;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(options: VoiceOptions, parts: VoiceParts) {
    this.options = options;
    this.parts = parts;
    this.position = new VoicePosition((point) => this.moved(point));
    if (!options.auth) this.stop(NEEDS_SIGN_IN);
    else if (!options.url) this.stop(NO_SERVICE);
    this.view = this.currentView();
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Joins the space, so people out of voice see who listens (ADR-0091). The first call counts. */
  connect(): void {
    if (this.retryTimer === undefined) void this.enter();
  }

  /** Joins voice, and the space first if the page is not in it. A failure shows in the view. */
  async join(): Promise<void> {
    if (this.over || this.click || this.view.status !== "off") return;
    const click = {};
    this.click = click;
    this.notice = null;
    if (!this.chat && !this.connecting) this.failures = 0;
    const entered = this.enter();
    this.publish();
    const chat = await entered;
    if (this.click !== click) return;
    if (chat) await this.speak(chat, click);
    if (this.click !== click) return;
    this.click = null;
    this.publish();
  }

  setMuted(muted: boolean): void {
    if (muted) this.chat?.mute();
    // The view shows a failure through the chat's events.
    else this.chat?.unmute().catch(() => undefined);
  }

  leave(): void {
    this.click = null;
    this.chat?.leaveVoice();
    this.publish();
  }

  voiceOf(userId: string): "off" | "on" | "muted" {
    const speaker = this.speakers.find((entry) => entry.userId === userId);
    if (!speaker) return "off";
    return speaker.muted ? "muted" : "on";
  }

  /** Ends voice for good, when the board closes or the server refuses it. */
  close(): void {
    this.click = null;
    this.stop(null);
    this.abort.abort();
    this.publish();
  }

  /** Places go out only in voice, so the service never follows a silent cursor (ADR-0103). */
  private moved(point: Point): void {
    if (this.chat && this.chat.voice.status !== "off") this.chat.move(point);
  }

  private async speak(chat: Chat, click: object): Promise<void> {
    const { point } = this.position;
    if (point) chat.move(point);
    try {
      await chat.joinVoice();
    } catch (error) {
      const code = failureCode(error);
      if (this.click === click && code !== "voice-cancelled") this.notice = noticeFor(code) ?? OUT_OF_REACH;
    }
  }

  /** Gives the space, or `null` after a failure. Two callers share one try. */
  private enter(): Promise<Chat | null> {
    if (this.over || this.chat) return Promise.resolve(this.chat);
    clearTimeout(this.retryTimer);
    this.retryTimer = undefined;
    this.connecting ??= this.tryOnce();
    return this.connecting;
  }

  private async tryOnce(): Promise<Chat | null> {
    const { url = "", space, auth, debug } = this.options;
    try {
      const chat = await this.parts.joinSpace({
        url,
        space,
        accessToken: auth?.accessToken ?? (() => ""),
        ...(auth ? { ticket: auth.ticket } : {}),
        signal: this.abort.signal,
        debug,
      });
      this.connecting = null;
      // The welcome can win the race against the abort of a closed board.
      if (this.over) void chat.leave();
      else this.entered(chat);
    } catch (error) {
      this.connecting = null;
      if (!this.over) this.failed(failureCode(error));
    }
    return this.chat;
  }

  private entered(chat: Chat): void {
    this.chat = chat;
    this.enteredAt = Date.now();
    this.notice = null;
    chat.on("people", () => this.publish());
    chat.on("voice", () => this.publish());
    chat.on("error", (error) => this.problem(chat, error));
    this.publish();
  }

  private problem(chat: Chat, error: ChatError): void {
    if (this.chat !== chat) return;
    const code = failureCode(error);
    if (chat.status === "closed" || isFinal(code)) {
      if (Date.now() - this.enteredAt >= HEALTHY_MS) this.failures = 0;
      return this.failed(code);
    }
    // The SDK still tries by itself, so a failed ticket or token is no news. Only the end of voice has a sentence here.
    const notice = noticeFor(error.code);
    if (!notice) return;
    this.notice = notice;
    this.publish();
  }

  /** The page is out of the space. */
  private failed(code: string): void {
    const notice = noticeFor(code) ?? OUT_OF_REACH;
    if (isFinal(code)) this.stop(notice);
    else {
      this.chat = null;
      this.notice = notice;
      const wait = Math.min(LONGEST_WAIT_MS, FIRST_WAIT_MS * 2 ** this.failures++);
      // Half of the wait is random, so the pages of a restarted service don't all return at once.
      this.retryTimer = setTimeout(() => void this.enter(), wait / 2 + (this.parts.random() * wait) / 2);
    }
    this.publish();
  }

  private stop(notice: VoiceNotice | null): void {
    this.over = true;
    this.notice = notice;
    clearTimeout(this.retryTimer);
    const { chat } = this;
    this.chat = null;
    if (chat) void chat.leave();
  }

  private currentView(): VoiceView {
    const { chat } = this;
    const { status, muted, available } = chat?.voice ?? { status: "off", muted: false, available: true };
    return {
      status: status === "off" && this.click ? "joining" : status,
      muted,
      offered: !this.over && available,
      ready: chat !== null || this.notice !== null,
      notice: available ? this.notice : NO_SERVICE,
      people: this.speakers.filter(({ userId }) => userId !== this.options.auth?.userId),
    };
  }

  /** Tells the page about a change. Each move of a person also lands here, and changes nothing that shows. */
  private publish(): void {
    this.speakers = this.chat ? speakers(this.chat.people) : [];
    const view = this.currentView();
    const key = JSON.stringify([view, this.speakers]);
    if (key === this.key) return;
    this.key = key;
    this.view = view;
    for (const listener of this.listeners) listener();
  }
}
