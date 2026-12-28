import { describe, expect, it } from "vitest";
import { browsersWereBusy, judge, LIMITS, type LimitName, type Measured } from "./limits.ts";

const names = Object.keys(LIMITS) as LimitName[];
/** Each number sits on its limit, which still passes. */
const good = (): Measured => Object.fromEntries(names.map((name) => [name, LIMITS[name].limit])) as Measured;

describe("req-001-twenty-voices: the limits", () => {
  it("AC-2: passes when each number sits on its limit", () => {
    expect(judge(good()).filter(({ ok }) => !ok)).toEqual([]);
    expect(judge(good())).toHaveLength(names.length);
  });

  for (const name of names) {
    it(`AC-2: "${LIMITS[name].label}" fails alone past its limit, and names itself`, () => {
      const { atLeast, limit, label } = LIMITS[name];
      const failed = judge({ ...good(), [name]: atLeast ? limit - 0.1 : limit + 0.1 }).filter(({ ok }) => !ok);
      expect(failed.map((row) => row.label)).toEqual([label]);
      expect(judge({ ...good(), [name]: NaN }).filter(({ ok }) => !ok).map((row) => row.label)).toEqual([label]);
    });
  }

  it("AC-2: asks for the target of the plan: sound within 3 seconds for 95% of the people", () => {
    expect(LIMITS.firstSound.limit).toBe(3000);
  });

  it("AC-2: a full machine widens the numbers of the browsers, and none of the servers", () => {
    const widened = names.filter((name) => LIMITS[name].whenBusy !== undefined);
    expect(widened).toEqual(["firstSound", "allVoices", "packets", "concealed", "leave", "comeBack"]);
    for (const name of names) {
      const { atLeast, limit, whenBusy = limit, label } = LIMITS[name];
      expect(judge({ ...good(), [name]: whenBusy }, true).filter(({ ok }) => !ok)).toEqual([]);
      const failed = judge({ ...good(), [name]: atLeast ? whenBusy - 0.1 : whenBusy + 0.1 }, true).filter(({ ok }) => !ok);
      expect(failed.map((row) => [row.label, row.limit])).toEqual([[label, whenBusy]]);
    }
  });

  it("AC-2: says when the browsers used up the machine", () => {
    expect(browsersWereBusy({ machineBusy: 0.8, pageLag: 100 })).toBe(false);
    expect(browsersWereBusy({ machineBusy: 0.91, pageLag: 100 })).toBe(true);
    expect(browsersWereBusy({ machineBusy: 0.8, pageLag: 501 })).toBe(true);
  });
});
