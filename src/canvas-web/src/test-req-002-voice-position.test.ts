import { describe, expect, it, vi } from "vitest";
import { bestAverage } from "./timing.ts";
import { VoicePosition } from "./voice-position.ts";

const setUp = () => {
  const send = vi.fn();
  return { send, position: new VoicePosition(send) };
};

describe("req-002-voice-position: where a person speaks and listens from", () => {
  it("AC-1: is the cursor, then the last cursor, then the centre of the view", () => {
    const { position } = setUp();
    expect(position.point).toBeNull();
    position.setViewCentre(() => ({ x: 500, y: 400 }));
    expect(position.point).toEqual({ x: 500, y: 400 });
    position.pointer({ x: 10, y: 20 });
    expect(position.point).toEqual({ x: 10, y: 20 });
    position.pointer({ x: 30, y: 40 });
    position.pointer(null);
    expect(position.point).toEqual({ x: 30, y: 40 });
  });

  it("AC-1: each pointer move goes out, and a pointer that leaves sends nothing", () => {
    const { send, position } = setUp();
    position.pointer({ x: 1, y: 2 });
    position.pointer(null);
    expect(send.mock.calls).toEqual([[{ x: 1, y: 2 }]]);
  });

  it("AC-1: a camera move goes out only until the first cursor", () => {
    const { send, position } = setUp();
    position.cameraMoved();
    expect(send).not.toHaveBeenCalled();
    let x = 5;
    position.setViewCentre(() => ({ x, y: 0 }));
    send.mockClear();
    position.cameraMoved();
    x = 9;
    position.cameraMoved();
    expect(send.mock.calls).toEqual([[{ x: 5, y: 0 }], [{ x: 9, y: 0 }]]);
    position.pointer({ x: 1, y: 1 });
    position.pointer(null);
    position.cameraMoved();
    expect(send).toHaveBeenCalledTimes(3);
  });

  it("AC-1: a view that starts sends its centre, unless there is a cursor", () => {
    const { send, position } = setUp();
    position.setViewCentre(() => ({ x: 5, y: 6 }));
    expect(send.mock.calls).toEqual([[{ x: 5, y: 6 }]]);
    position.setViewCentre(null);
    expect(send).toHaveBeenCalledTimes(1);
    position.pointer({ x: 1, y: 1 });
    position.setViewCentre(() => ({ x: 7, y: 7 }));
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("AC-1: a rebuilt view keeps the last cursor, and a view that is gone gives no centre", () => {
    const { position } = setUp();
    position.setViewCentre(() => ({ x: 5, y: 5 }));
    position.setViewCentre(null);
    expect(position.point).toBeNull();
    position.pointer({ x: 1, y: 1 });
    position.setViewCentre(() => ({ x: 7, y: 7 }));
    expect(position.point).toEqual({ x: 1, y: 1 });
  });

  it("NFR: a move averages under 1 microsecond over 10000 calls", () => {
    const position = new VoicePosition(() => undefined);
    expect(bestAverage((i) => position.pointer({ x: i, y: -i }), 10_000, 50)).toBeLessThan(0.001);
  });
});
