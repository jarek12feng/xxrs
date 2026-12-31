import { describe, expect, it } from "vitest";
import { createGame } from "../src/core";
import { milestoneFeedback } from "../src/milestone-feedback";
import { commandFilm, milestoneFilm, openedWell } from "../src/presentation/cinema-events";
import { films } from "../src/presentation/cinema";
describe("剧情演出", () => {
  it("石偶让路只播一次，战败不播", () => {
    const before = createGame("沈行舟", "sword", 127);
    const after = structuredClone(before);
    before.foundationJourney.won = [];
    after.foundationJourney.won = ["well"];
    expect(openedWell(before, after)).toBe(true);
    expect(openedWell(after, after)).toBe(false);
    after.status = "dead";
    expect(openedWell(before, after)).toBe(false);
  });
  it("筑基窗前应约用信笺，提议与已经结契的存档不重放", () => {
    const promised = createGame("沈行舟", "sword", 127);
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
    const s = createGame("沈行舟", "sword", 127);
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
