import { beforeAll, describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { tideEdition, tidePeriod } from "../src/tide-survey";
import { tideBoats } from "../src/world-revisits/tide-boats";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";

function advance(start: State, until: number, step = 12) {
  let s = start;
  while (s.month < until) {
    const next = dispatch(s, { type: "advance", activity: "work",
      months: Math.min(until - s.month, step), id: "boat-" + s.month });
    if (next.month <= s.month) throw Error("stopped at " + s.month);
    s = next;
  }
  return s;
}
let pier: State, sailing: State, arrival: State;
beforeAll(() => {
  pier = conclaveCheckpoint();
  // At the opening of an even tide the right bank is calm. The date we
  // reached the pier can vary as earlier training and travel are tuned.
  const { opens, closes } = tideEdition(2 * (Math.floor(pier.month / (2 * tidePeriod)) + 1));
  sailing = advance(pier, opens);
  arrival = advance(sailing, closes);
});
const buy = (s: State, offer: "netIron" | "netHerbs" = "netIron") =>
  dispatch(s, { type: "revisit", action: { site: "ferry", offer }, id: "boat-buy" });

describe("古渡收潮船", () => {
  it("船期不靠进场、读信或参探推进，逐月、长行和读档在涨潮日一致", () => {
    expect(tideBoats({ ...pier, outerSea: { ...pier.outerSea, notice: null } })).toBeUndefined();
    expect(tideBoats({ ...pier, outerSea: { ...pier.outerSea, cleared: 1 } })).toBeUndefined();
    expect(tideBoats(advance(pier, sailing.month - 1))?.stage).toBe("ready");
    expect(tideBoats(sailing)?.stage).toBe("out");
    const end = advance(sailing, arrival.month - 1, 1);
    expect(tideBoats(end)?.stage).toBe("out");
    const saved = migrateSave(JSON.parse(JSON.stringify(end)));
    expect(tideBoats(advance(saved, arrival.month))).toEqual(tideBoats(arrival));
    expect(tideBoats(arrival)?.cargo?.id).toBe("netIron");
    const later = advance(arrival, arrival.month + tidePeriod);
    expect(tideBoats(later)?.cargo?.id).toBe("netHerbs");
    expect(later.tideSurvey.edition).toBe(0);
  });
  it("实探浅廊会改变本期货物，私图、折返或中断不能冒作带路", () => {
    const surveyed = dispatch(sailing, { type: "tideSurvey", action: "careful", id: "shallow" });
    expect(surveyed.tideSurvey.outcome).toBe("careful");
    const returned = advance(surveyed, arrival.month);
    expect(tideBoats(returned)?.cargo?.id).toBe("netHerbs");
    expect(buy(returned, "netHerbs").herbs).toBe(returned.herbs + 8);
    const second = advance(returned, arrival.month + tidePeriod);
    expect(tideBoats(second)?.text).toContain("隔了十年");
    expect(tideBoats(advance(second, second.month + tidePeriod))?.cargo?.id).toBe("netIron");
    const privateChart = { ...returned, outerSea: { ...returned.outerSea, pact: "private" as const } };
    expect(tideBoats(privateChart)).toEqual(tideBoats(arrival));
    for (const outcome of ["retreated", "interrupted"] as const)
      expect(tideBoats({ ...returned, tideSurvey: { ...returned.tideSurvey, outcome } })).toEqual(tideBoats(arrival));
  });
  it("开舱有价，原地成交，不耗种子与月份，离港后旧指令失效", () => {
    const before = structuredClone(arrival);
    expect(buy(sailing)).toBe(sailing);
    expect(buy(arrival, "netHerbs")).toBe(arrival);
    const bought = buy(arrival);
    expect(bought.workshop.iron).toBe(arrival.workshop.iron + 2);
    expect(bought.stones).toBe(arrival.stones - 12);
    expect(bought.month).toBe(arrival.month);
    expect(bought.seed).toBe(arrival.seed);
    expect(bought.outerSea.last).toContain("玄铁料 2 份");
    expect(buy(bought)).toBe(bought);
    expect(validState(bought)).toBe(true);
    expect(migrateSave(JSON.parse(JSON.stringify(bought)))).toEqual(buy(before));
    for (const blocked of [
      { ...arrival, outerSea: { ...arrival.outerSea, location: "home" as const } },
      { ...arrival, stones: 11 },
      { ...arrival, workshop: { ...arrival.workshop, iron: 1e9 } },
    ]) expect(buy(blocked)).toBe(blocked);
    expect(arrival).toEqual(before);
    const last = advance(arrival, arrival.month + 23);
    expect(tideBoats(last)?.stage).toBe("berthed");
    const gone = advance(last, last.month + 1);
    expect(tideBoats(gone)?.stage).toBe("gone");
    expect(buy(gone)).toBe(gone);
  });
});
