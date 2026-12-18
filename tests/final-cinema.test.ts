import { describe, expect, it } from "vitest";
import { dispatch, migrateSave, type State } from "../src/core";
import type { NascentJourneyMove } from "../src/nascent-journey/rules";
import { milestoneFeedback } from "../src/milestone-feedback";
import { commandFilm, journeyFilm, milestoneFilm, openedWell } from "../src/presentation/cinema-events";
import { films } from "../src/presentation/cinema";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";

let serial = 0;
function walk(s: State, ...moves: NascentJourneyMove[]) {
  for (const kind of moves) {
    const n = dispatch(s, { id: "cinema-" + serial++, type: "nascentJourney", action: {kind} });
    expect(n, kind).not.toBe(s);
    s = n;
  }
  return s;
}
function ferry() {
  const start = migrateSave(lamp);
  return start.nascentJourney.location === "pass" ? walk(start, "returnHome", "visitFerry") : walk(start, "returnFerry");
}
describe("归卷演出", () => {
  it("留界后继续巡游不重放", () => {
    const before = walk(ferry(), "returnHome");
    const stay = walk(before, "leaveChronicle");
    expect(journeyFilm(before, stay)).toBe("stay");
    expect(journeyFilm(stay, walk(stay, "visitFerry"))).toBeUndefined();
  });
  it("叩门失手不提前递卷，选择收卷人后才传法", () => {
    const before = walk(ferry(), "visitGate", "startKnock", "splitRush", "abandonTrace", "guardRecall", "abandonTrace", "anchorGlare");
    const back = walk(before, "abandonTrace");
    expect(journeyFilm(before, back)).toBeUndefined();
    const taught = walk(back, "teachEstate");
    expect(journeyFilm(back, taught)).toBe("teach");
    expect(journeyFilm(taught, walk(taught, "seeTeaching"))).toBeUndefined();
  });
  it("飞升只在第三关通过后出现，天外靠岸和读档不重放", () => {
    const before = walk(ferry(), "visitGate", "startKnock", "splitSeam", "guardRecall");
    const won = walk(before, "anchorReverse");
    expect(journeyFilm(before, won)).toBe("ascend");
    expect(journeyFilm(won, walk(won, "landBeyond"))).toBeUndefined();
    expect(journeyFilm(won, migrateSave(won))).toBeUndefined();
  });
  it("满境、辨认梨树、石偶让路各一次，战败不播", () => {
    const before = migrateSave(lamp);
    const after = structuredClone(before);
    before.nascentJourney.growth.cultivation = 2399;
    expect(journeyFilm(before, after)).toBe("gate");
    before.nascentJourney.growth.cultivation = 2400;
    before.nascentJourney.boat.tree = false;
    after.nascentJourney.boat.tree = true;
    expect(journeyFilm(before, after)).toBe("return");
    expect(journeyFilm(after, after)).toBeUndefined();
    before.foundationJourney.won = [];
    after.foundationJourney.won = ["well"];
    expect(openedWell(before, after)).toBe(true);
    expect(openedWell(after, after)).toBe(false);
    after.status = "dead";
    expect(openedWell(before, after)).toBe(false);
    expect(journeyFilm(before, after)).toBeUndefined();
  });
  it("筑基窗前应约用信笺，提议与已经结契的存档不重放", () => {
    const promised = migrateSave(lamp);
    promised.social.gender = "male";
    promised.foundationJourney.bond = "promised";
    const agreed = structuredClone(promised);
    agreed.foundationJourney.bond = "covenant";
    const intent = { type: "foundationJourney", action: { kind: "covenant" } } as const;
    expect(commandFilm(promised, promised, { type: "foundationJourney", action: { kind: "propose" } })).toBeUndefined();
    expect(commandFilm(promised, agreed, intent)).toEqual({ kind: "vow", variant: "letter" });
    expect(commandFilm(agreed, agreed, intent)).toBeUndefined();
    agreed.social.gender = "female";
    expect(commandFilm(promised, agreed, intent)?.kind).toBe("yinVow");
    expect(films.vow.seconds).toBe(25);
    expect(films.yinVow.seconds).toBe(15);
  });
  it("结契取实际信物，金丹分别使用侧堤", () => {
    const s = migrateSave(lamp);
    s.nascentSoul.ceremony = "discussed";
    s.social.gender = "male";
    for (const token of ["cord","map"] as const) {
      const n = structuredClone(s);
      n.nascentSoul.ceremony = "witnessed";
      n.nascentSoul.covenant.token = token;
      for (const promise of ["return","letters"] as const) {
        n.nascentSoul.covenant.promise = promise;
        for (const realm of [2, 3] as const) {
          s.realm = n.realm = realm;
          expect(milestoneFilm(milestoneFeedback(s,n))).toEqual({
            kind: "vow", variant: token, promise, vowAttire: realm === 3 ? "nascent" : "golden",
          });
        }
      }
      n.social.gender = "female";
      expect(milestoneFilm(milestoneFeedback(s,n))).toEqual({kind:"yinVow",variant:token});
    }
    s.goldenStory.reunion.stage = "shared";
    const next = structuredClone(s);
    next.goldenStory.reunion.stage = "departed";
    expect(milestoneFilm(milestoneFeedback(s,next))).toEqual({kind:"farewell", variant:"dike"});
    expect(milestoneFilm(milestoneFeedback(next,next))).toBeUndefined();
  });
  it("每部影片的声音按时间排序且不越界", () => {
    for(const film of Object.values(films)) {
      let last = -1;
      for(const [t] of film.cues) {
        expect(t).toBeGreaterThan(last);
        expect(t).toBeLessThan(film.seconds);
        last = t;
      }
    }
  });
});
