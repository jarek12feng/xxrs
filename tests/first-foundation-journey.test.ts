import { describe, expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { firstFoundationJourney } from "../src/foundation-journey/first-journey";
import { travelQuote } from "../src/wayfaring/rules";

function atHome() {
  const s = createCultivator("看路人", "wood", 42, "insightful", "male");
  s.realm = 1;
  s.adventure.step = "done";
  return s;
}

describe("筑基出关后的去向", () => {
  it("按真实进度露出青嶂、石梁和渡口，御剑耗月取自原有报价", () => {
    const s = atHome();
    expect(firstFoundationJourney(s)?.kind).toBe("ridge");
    s.adventure.road.surveyed = true;
    expect(firstFoundationJourney(s)?.kind).toBe("survey");
    s.foundationJourney.heroine.meeting = "insight";
    expect(firstFoundationJourney(s)?.label).toBe("看无名渡的陆路");
    s.wayfaring.swordFlight = "practiced";
    const before = structuredClone(s);
    const next = firstFoundationJourney(s);
    expect(next).toMatchObject({ kind: "ferry", label: "看无名渡的御剑路程" });
    expect(next?.clue).toContain(`御剑 ${travelQuote(s, "ferry", "flight").remaining} 月，陆路 ${travelQuote(s, "ferry", "land").remaining} 月`);
    expect(s).toEqual(before);
  });

  it("已经到过无名渡、身在异处或需先处理事件时不显示首程", () => {
    const s = atHome();
    s.foundationJourney.ferry = 1;
    expect(firstFoundationJourney(s)).toBeNull();
    s.foundationJourney.ferry = 0;
    s.foundationJourney.location = "estate";
    expect(firstFoundationJourney(s)).toBeNull();
    s.foundationJourney.location = "home";
    s.pending = { id: "stop", kind: "meeting" };
    expect(firstFoundationJourney(s)).toBeNull();
  });
});
