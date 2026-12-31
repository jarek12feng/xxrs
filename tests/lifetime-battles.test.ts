import { thunderEcho } from "../src/retreat-rift/thunder-echo";

import { expect, it } from "vitest";
import { createGame, type State } from "../src/core";
import { applyCombatArt, enemyCounter, mainCombatArt, type ArtContext } from "../src/combat";
import { gameArts } from "../src/combat/game";

for (const realm of [0, 1, 2, 3]) {
  it("三门同一境界的追击、回根和借力都以实招与修习为准 " + realm, () => {
    for (const [main, previous, tell] of [
      ["blade", "discern", "strike"],
      ["spring", "strike", "guard"],
      ["breath", "guard", "discern"],
    ] as const) {
      const id = mainCombatArt[main];
      const c: ArtContext = {
        main,
        mainActive: true,
        previous,
        tell,
        tools: [],
        herbs: 1,
        opponent: "human",
        discipline: { realm, rank: realm ? 2 : 1 },
      };
      const base = applyCombatArt({ ...c, discipline: undefined }, id, 50, 35, {
        hp: 40,
        max: 80,
      });
      const hit = applyCombatArt(c, id, 50, 35, { hp: 40, max: 80 });
      expect(base.opportunity).toBeUndefined();
      expect(hit.opportunity).toBeTruthy();
      expect(gameArts(c).find((a) => a.id === id)?.opportunity).toBe(
        hit.opportunity,
      );
      expect(
        applyCombatArt({ ...c, previous: "none" }, id, 50, 35).opportunity,
      ).toBeUndefined();
      if (main === "spring") {
        expect(hit.herbs).toBe(1);
        expect(hit.healing).toBeGreaterThan(base.healing);
        expect(
          applyCombatArt({ ...c, terrain: "frost" }, id, 50, 35).opportunity,
        ).toBeUndefined();
      } else {
        expect(hit.damage).toBeGreaterThan(base.damage);
        if (main === "blade")
          expect(hit.incoming).toBeGreaterThan(base.incoming);
        else expect(hit.incoming).toBeLessThan(base.incoming);
      }
    }
  });
  it("对手只反制错招，首合与正确应对不罚 " + realm, () => {
    for (const foe of [
      "beast",
      "human",
      "array",
      "tide",
      "spar",
      "mentor",
    ] as const) {
      const rule = { foe, realm };
      expect(enemyCounter(rule, 0, "", "strike", false, 30, 3)).toBeUndefined();
      expect(
        enemyCounter(rule, 2, "strike", "strike", true, 30, 3),
      ).toBeUndefined();
      expect(
        enemyCounter(rule, 2, "strike", "strike", false, 30, 3)!.incoming,
      ).toBeGreaterThan(3);
    }
  });
}
it("低阶人兽能追击第三合的换招失误，主修本手与筑基固定阵路仍有余地", () => {
  for (const realm of [0, 1]) {
    const attempt = (foe: "beast" | "human" | "array", turn: number, main: string) =>
      enemyCounter({ foe, realm, exposedArray: true }, turn, "guard", "strike", false, 30, 3, main);
    expect(attempt("human", 1, "spring")).toBeUndefined();
    expect(attempt("human", 2, "spring")!.incoming).toBeGreaterThan(3);
    expect(attempt("beast", 2, "breath")!.damage).toBeLessThan(30);
    expect(attempt("beast", 2, "blade")).toBeUndefined();
    expect(attempt("array", 1, "spring")).toBeUndefined();
    expect(attempt("array", 2, "blade")).toBeUndefined();
    if (realm === 0) expect(attempt("array", 2, "spring")?.warning).toBe("阵势反震");
    else expect(attempt("array", 2, "spring")).toBeUndefined();
  }
});
it.each([["swordRush","strike"], ["springBind","guard"], ["qiWave","discern"]] as const)(
  "劫雷记住%s，失手不能散雷，基础招和重施各结算一次", (art, move) => {
    const game = {...createGame("沈行舟", "sword", 127), realm:3} as State;
    expect(thunderEcho(game,undefined,art,undefined)?.next).toBe(art);
    expect(thunderEcho(game,art,undefined,undefined)?.next).toBe(art);
    expect(thunderEcho(game,art,art,undefined)).toMatchObject({next:undefined,damage:-44,incoming:24});
    expect(thunderEcho(game,art,undefined,move)).toMatchObject({next:undefined,damage:art==="springBind"?54:12,incoming:-6});
    expect(thunderEcho({...game,realm:2},art,art,undefined)).toBeUndefined();
  }
);

it("主修长春诀须迎准重压才能接雷，借术和连续重施不能再得此劲", () => {
  const s = createGame("林知远", "wood", 277, "sturdy", "male");
  s.realm = 3;
  s.journey.main = "spring";
  expect(thunderEcho(s, undefined, "springBind", "guard")).toMatchObject({ damage: 48, effect: "青根接雷" });
  expect(thunderEcho(s, undefined, "springBind", undefined)?.damage).toBe(0);
  expect(thunderEcho(s, "springBind", "springBind", "guard")?.damage).toBe(-44);
  s.journey.main = "blade";
  expect(thunderEcho(s, undefined, "springBind", "guard")?.damage).toBe(0);
});
