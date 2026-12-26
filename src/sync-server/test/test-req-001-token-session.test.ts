import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthUnavailable, Unauthorised } from "../src/auth.ts";
import { createTokenSession, RENEW_GAP_MS } from "../src/token-session.ts";

beforeEach(() => void vi.useFakeTimers({ now: 0 }));
afterEach(() => void vi.useRealTimers());

/** A session whose checks wait until the test answers them. */
function setup(expiresAt = 10_000) {
  const answers: Array<{ token: string; pass(expiry: number): void; fail(err: Error): void }> = [];
  const onExpired = vi.fn();
  const onRefused = vi.fn();
  const onUnavailable = vi.fn();
  const session = createTokenSession({
    expiresAt,
    check: (token) => new Promise((resolve, reject) => answers.push({ token, pass: resolve, fail: reject })),
    onExpired,
    onRefused,
    onUnavailable,
  });
  return { session, answers, onExpired, onRefused, onUnavailable };
}

const settle = () => vi.advanceTimersByTimeAsync(0);

describe("req-001-token-session: renewals on one connection", () => {
  it("AC-1: a flood of tokens runs one check at a time, then only the newest", async () => {
    const t = setup();
    for (let i = 0; i < 100; i++) t.session.renew(`t${i}`);
    expect(t.answers.map((answer) => answer.token)).toEqual(["t0"]);
    t.answers[0]!.pass(20_000);
    await settle();
    expect(t.answers).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(RENEW_GAP_MS);
    expect(t.answers.map((answer) => answer.token)).toEqual(["t0", "t99"]);
    t.answers[1]!.pass(30_000);
    await vi.advanceTimersByTimeAsync(28_000);
    expect(t.onExpired).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    expect(t.onExpired).toHaveBeenCalledTimes(1);
    expect(t.answers).toHaveLength(2);
  });

  it("AC-1: each renewal of a long call moves the expiry", async () => {
    const t = setup();
    for (let i = 0; i < 5; i++) {
      t.session.renew(`t${i}`);
      expect(t.answers).toHaveLength(i + 1);
      t.answers[i]!.pass(20_000 + i * 10_000);
      await vi.advanceTimersByTimeAsync(9000);
    }
    expect(t.onExpired).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(15_000);
    expect(t.onExpired).toHaveBeenCalledTimes(1);
  });

  it("AC-1: an older expiry never moves the timer backwards", async () => {
    const t = setup();
    t.session.renew("stale");
    t.answers[0]!.pass(5000);
    await vi.advanceTimersByTimeAsync(9999);
    expect(t.onExpired).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(t.onExpired).toHaveBeenCalledTimes(1);
  });

  it("AC-1: a check that ends after the close arms no timer and reports nothing", async () => {
    const t = setup();
    t.session.renew("late");
    t.session.renew("later");
    t.session.end();
    t.answers[0]!.pass(20_000);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(vi.getTimerCount()).toBe(0);
    expect(t.onExpired).not.toHaveBeenCalled();
    expect(t.answers).toHaveLength(1);

    const refused = setup();
    refused.session.renew("late");
    refused.session.end();
    refused.answers[0]!.fail(new Unauthorised());
    await settle();
    expect(refused.onRefused).not.toHaveBeenCalled();
  });

  it("AC-2: a refused token reports once and stops the rest", async () => {
    const t = setup();
    t.session.renew("bad");
    t.session.renew("next");
    t.answers[0]!.fail(new Unauthorised());
    await vi.advanceTimersByTimeAsync(60_000);
    expect(t.onRefused).toHaveBeenCalledTimes(1);
    expect(t.answers).toHaveLength(1);
    expect(t.onExpired).not.toHaveBeenCalled();
  });

  it("AC-2: an outage keeps the old expiry", async () => {
    const t = setup();
    t.session.renew("unchecked");
    t.answers[0]!.fail(new AuthUnavailable());
    await settle();
    expect(t.onUnavailable).toHaveBeenCalledTimes(1);
    expect(t.onRefused).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(t.onExpired).toHaveBeenCalledTimes(1);
  });
});
