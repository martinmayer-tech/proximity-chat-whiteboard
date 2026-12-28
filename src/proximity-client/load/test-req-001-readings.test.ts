import { describe, expect, it } from "vitest";
import { fewestVoices, percentile, summarise, type PersonReading, type VoiceReading } from "./readings.ts";

const voice = (peerId: string, over: Partial<VoiceReading> = {}): VoiceReading => ({ peerId, packets: 100, lost: 0, concealed: 0, samples: 96_000, energy: 1, ...over });
const reading = (at: number, voices: VoiceReading[], over: Partial<PersonReading> = {}): PersonReading => ({ at, bytesIn: 0, bytesOut: 0, voices, ...over });

describe("req-001-twenty-voices: what each person hears, from the receiver's own counters", () => {
  it("AC-1: finds the fewest voices of anyone in any reading", () => {
    const readings = [{ ada: reading(0, [voice("bo"), voice("cy")]), bo: reading(0, [voice("ada"), voice("cy")]) }, { ada: reading(2000, [voice("bo")]), bo: reading(2000, [voice("ada"), voice("cy")]) }];
    expect(fewestVoices(readings, ["ada", "bo"])).toBe(1);
    expect(fewestVoices(readings, ["bo"])).toBe(2);
  });

  it("AC-1: counts a person with no reading as one who hears nobody", () => {
    expect(fewestVoices([{}], ["ada"])).toBe(0);
  });

  it("AC-1: names the slowest two seconds, and the worst pair for loss and for hidden gaps", () => {
    const readings = [
      { ada: reading(0, [voice("bo", { packets: 0, samples: 0, energy: 0 }), voice("cy", { packets: 0, samples: 0, energy: 0 })]) },
      { ada: reading(2000, [voice("bo", { packets: 100, samples: 100, energy: 1 }), voice("cy", { packets: 60, lost: 40, concealed: 25, samples: 100, energy: 0 })]) },
      { ada: reading(4000, [voice("bo", { packets: 200, samples: 200, energy: 2 }), voice("cy", { packets: 160, lost: 40, concealed: 25, samples: 200, energy: 1 })]) },
    ];
    expect(summarise(readings, ["ada"])).toMatchObject({ pairs: 2, packetsPerSecond: 30, lostPercent: 20, concealedPercent: 12.5, silentWindows: 1 });
  });

  it("AC-3: starts a pair again when its person came back with new counters", () => {
    const readings = [{ ada: reading(0, [voice("bo", { packets: 5000 })]) }, { ada: reading(2000, [voice("bo", { packets: 20 })]) }, { ada: reading(4000, [voice("bo", { packets: 120, samples: 192_000, energy: 2 })]) }];
    expect(summarise(readings, ["ada"])).toMatchObject({ packetsPerSecond: 50, silentWindows: 0 });
  });

  it("AC-3: skips a pair that isn't in both readings", () => {
    const readings = [{ ada: reading(0, [voice("bo")]) }, { ada: reading(2000, [voice("cy")]) }];
    expect(summarise(readings, ["ada"])).toMatchObject({ pairs: 0, packetsPerSecond: 0 });
  });

  it("AC-1: gives the median traffic of a person, and leaves out a new connection", () => {
    const at = (time: number, bytesIn: number, bytesOut: number) => reading(time, [], { bytesIn, bytesOut });
    const readings = [{ ada: at(0, 0, 0) }, { ada: at(2000, 25_000, 2500) }, { ada: at(4000, 10, 10) }];
    expect(summarise(readings, ["ada"])).toMatchObject({ kbitIn: 100, kbitOut: 10 });
  });

  it("AC-1: takes a percentile from the sorted values, and none from nothing", () => {
    expect(percentile([40, 10, 30, 20], 0.5)).toBe(20);
    expect(percentile([40, 10, 30, 20], 0.95)).toBe(40);
    expect(percentile([10, 20], 0)).toBe(10);
    expect(percentile([], 0.5)).toBeNaN();
  });
});
