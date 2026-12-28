import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SpatialGraph, type GraphParts } from "../src/spatial.ts";
import { FakeAudioElement, FakeContext, FakeStream, FakeTrack } from "./fake-audio.ts";
import { DISTANCES } from "./fake-socket.ts";

beforeEach(() => void vi.stubGlobal("MediaStream", FakeStream));
afterEach(() => void vi.unstubAllGlobals());

function build(debug = false, change: (context: FakeContext) => void = () => undefined) {
  const context = new FakeContext();
  change(context);
  const page = new EventTarget();
  const elements: FakeAudioElement[] = [];
  const createAudio = () => {
    const element = new FakeAudioElement();
    elements.push(element);
    return element;
  };
  const graph = new SpatialGraph({ createContext: () => context, createAudio, page } as unknown as GraphParts, debug);
  const add = (peerId: string, track = new FakeTrack()) => {
    graph.add(peerId, track as unknown as MediaStreamTrack, 100);
    return track;
  };
  const place = (own: number | null, others: Record<string, number | null>) =>
    graph.place(
      own === null ? null : { x: own, y: 2 },
      (peerId) => (others[peerId] == null ? null : { x: others[peerId], y: 3 }),
      DISTANCES,
    );
  /** The panner and the gain of the newest voice. */
  const newest = () => ({ panner: context.of("panner").at(-1)!, range: context.of("gain").at(-1)!, source: context.of("source").at(-1)! });
  return { context, page, elements, graph, add, place, newest };
}

describe("req-006-proximity-sdk: the audio scene", () => {
  it("starts the audio, warms up HRTF, and faces the listener up the page", () => {
    const { context } = build();
    expect(context.resume).toHaveBeenCalledTimes(1);
    expect(context.of("panner").map(({ panningModel }) => panningModel)).toEqual(["HRTF"]);
    const { forwardX, forwardY, forwardZ, upX, upY, upZ } = context.listener;
    expect([forwardX, forwardY, forwardZ, upX, upY, upZ].map((param) => param!.value)).toEqual([0, 0, -1, 0, 1, 0]);
    expect(context.of("gain")[0]!.outputs).toEqual([context.destination]);
    expect(context.of("analyser")).toEqual([]);
  });

  it("wires a voice through its panner and gain, and holds a muted element for Chromium", () => {
    const { context, elements, add, newest } = build();
    const track = add("b");
    const { source, panner, range } = newest();
    expect(source.outputs).toEqual([panner]);
    expect(panner.outputs).toEqual([range]);
    expect(range.outputs).toEqual([context.of("gain")[0]]);
    expect(panner).toMatchObject({ panningModel: "HRTF", distanceModel: "inverse", refDistance: 100, rolloffFactor: 1 });
    expect(range.gain.value).toBe(0);
    expect(source.stream!.tracks).toEqual([track]);
    expect(elements[0]).toMatchObject({ muted: true, srcObject: source.stream });
    expect(elements[0]!.play).toHaveBeenCalled();
  });

  it("puts a new voice straight in its place, fades it in, then glides", () => {
    const { context, graph, add, place, newest } = build();
    add("b");
    place(0, { b: 750 });
    const { panner, range } = newest();
    expect([panner.positionX.value, panner.positionY.value, panner.positionZ.value]).toEqual([750, 0, 3]);
    expect(panner.positionX.glides).toEqual([]);
    expect(range.gain.glides).toHaveLength(1);
    expect(range.gain.setTargetAtTime).toHaveBeenCalledWith(range.gain.value, 7, 0.05);
    place(0, { b: 750 });
    expect(range.gain.glides).toHaveLength(1);
    place(10, { b: 700 });
    expect(panner.positionX.cancelAndHoldAtTime).toHaveBeenCalledWith(7);
    expect(panner.positionX.setTargetAtTime).toHaveBeenCalledWith(700, 7, 0.05);
    expect(panner.positionZ.glides).toEqual([]);
    expect(context.listener.positionX!.setTargetAtTime).toHaveBeenCalledWith(10, 7, 0.05);
    expect(graph.aims()).toMatchObject({ listener: { x: 10, y: 0, z: 2 }, voices: [{ peerId: "b", x: 700, y: 0, z: 3 }] });
    expect(graph.aims().voices[0]!.gain).toBeCloseTo(0.62, 2);
  });

  it("silences a voice with no place, and any voice while the listener has none", () => {
    const { graph, add, place } = build();
    add("b");
    place(0, { b: 10 });
    expect(graph.aims().voices[0]!.gain).toBe(1);
    place(0, { b: null });
    expect(graph.aims().voices[0]).toMatchObject({ gain: 0, x: 10 });
    place(0, { b: 10 });
    place(null, { b: 10 });
    expect(graph.aims()).toMatchObject({ listener: { x: 0 }, voices: [{ gain: 0 }] });
  });

  it("works in Firefox, which has no AudioParams on the listener and no hold", () => {
    const { context, add, place, newest } = build(false, ({ listener }) => {
      listener.forwardX = undefined;
      listener.positionX = undefined;
    });
    expect(context.listener.setOrientation).toHaveBeenCalledWith(0, 0, -1, 0, 1, 0);
    add("b");
    const { positionX } = newest().panner;
    (positionX as { cancelAndHoldAtTime: unknown }).cancelAndHoldAtTime = undefined;
    place(5, { b: 10 });
    place(5, { b: 20 });
    expect(context.listener.setPosition).toHaveBeenCalledWith(5, 0, 2);
    expect(positionX.cancelScheduledValues).toHaveBeenCalledWith(7);
    expect(positionX.value).toBe(20);
  });

  it("takes a voice apart, and replaces the track of a peer that comes back", () => {
    const { elements, graph, add, newest } = build();
    const first = add("b");
    const { source, panner, range } = newest();
    const second = add("b");
    expect([source.outputs, panner.outputs, range.outputs]).toEqual([[], [], []]);
    expect(elements[0]!.srcObject).toBeNull();
    graph.remove("b", first as unknown as MediaStreamTrack);
    expect(graph.peers).toEqual(["b"]);
    graph.remove("b", second as unknown as MediaStreamTrack);
    graph.remove("b");
    expect(graph.peers).toEqual([]);
  });

  it("starts suspended audio again on the next gesture, and stops listening after the close", async () => {
    const { context, page, elements, graph, add } = build(false, (fake) => {
      fake.resume = vi.fn(() => Promise.reject(new Error("no gesture")));
    });
    add("b");
    elements[0]!.play.mockRejectedValue(new Error("no gesture"));
    page.dispatchEvent(new Event("pointerdown"));
    page.dispatchEvent(new Event("keydown"));
    expect(context.resume).toHaveBeenCalledTimes(3);
    expect(elements[0]!.play).toHaveBeenCalledTimes(3);
    context.state = "running";
    page.dispatchEvent(new Event("pointerdown"));
    expect(context.resume).toHaveBeenCalledTimes(3);
    context.state = "suspended";
    context.close.mockRejectedValue(new Error("closed"));
    graph.close();
    page.dispatchEvent(new Event("pointerdown"));
    page.dispatchEvent(new Event("keydown"));
    expect(context.resume).toHaveBeenCalledTimes(3);
    expect(context.close).toHaveBeenCalledTimes(1);
    expect(graph.peers).toEqual([]);
    await Promise.resolve();
  });

  it("reads the level at each ear, and the head-shadow band on its own", () => {
    const { context, graph } = build(true);
    const [left, right] = context.of("analyser") as [ReturnType<typeof context.of>[number], ReturnType<typeof context.of>[number]];
    const [splitter] = context.of("splitter");
    expect(splitter!.outputs).toEqual([left, right]);
    expect(context.of("gain")[0]!.outputs).toContain(splitter);
    expect([left.fftSize, left.smoothingTimeConstant]).toEqual([8192, 0]);
    // With this size, the bins stand for 0, 1000, 2000, 7000, and 8000 Hz or so.
    left.fftSize = right.fftSize = 48;
    left.bins = [-10, -10, -20, ...Array<number>(5).fill(-Infinity), -10];
    right.bins = Array<number>(9).fill(-Infinity);
    const levels = graph.levels();
    expect(levels.left).toBeCloseTo(-20, 5);
    expect(levels.right).toBe(-150);
    expect(levels.total).toBeCloseTo(10 * Math.log10(0.31), 5);
    right.bins = [-10, -Infinity, -Infinity, -Infinity, -Infinity, -Infinity, -Infinity, -30, -Infinity];
    expect(graph.levels().right).toBeCloseTo(-30, 5);
    expect(graph.levels().total).toBeCloseTo(10 * Math.log10(0.411), 5);
  });
});
