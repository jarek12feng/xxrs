import { expect, it } from "vitest";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { expectedMove } from "../src/foundation-journey/tactics";
import { foundationTurn } from "../src/foundation-journey/combat";
import { dispatch, migrateSave, validState } from "../src/core";
import { ordinary, schools, sects, tempers } from "../src/combat/ordinary";
import { spar, sparTurn } from "../src/combat/spar";
import { openRival, rivalCast, rivalIntent } from "../src/combat/rivals";
import { expeditionRound } from "../src/expedition/combat";
import { expeditionSession } from "../tools/expedition-simulation";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";

it("builds eight distinct schools at each rank and keeps close contact to low ranks", () => {
  for (const realm of [0, 1, 2, 3] as const) {
    const motions = new Set(),
      arts = new Set(),
      treasures = new Set();
    for (const school of schools)
      for (const temper of tempers) {
        const o = ordinary({ realm, school, temper, sect: "照霜门" });
        expect(o.hp).toBeGreaterThan(0);
        expect(o.attack).toBeGreaterThan(0);
        expect(o.close).toBe(realm < 2 && ["blade", "body"].includes(school));
        motions.add(o.motion);
        arts.add(o.technique);
        treasures.add(o.artifact.name);
      }
    for (const set of [motions, arts, treasures]) expect(set.size).toBe(8);
  }
});
it("settles every selectable rank, sect, school and temper with legal pools", () => {
  const base = contestCheckpoint(false, "blade");
  for (const realm of [0, 1, 2, 3] as const) {
    const game = { ...base, realm };
    for (const sect of sects)
      for (const school of schools)
        for (const temper of tempers) {
          const enemy = ordinary({ realm, school, sect, temper });
          let p = spar(game, enemy);
          for (let i = 0; i < 12; i++) {
            const move = rivalIntent(p.battle, "", p.battle.maxEnemy!, enemy)!.skill.response;
            const turn = sparTurn(game, p, move)!;
            const { mana, focus, uses } = turn.battle.rival!.pools;
            expect(
              mana >= 0 &&
                mana <= enemy.mana &&
                focus >= 0 &&
                focus <= enemy.focus &&
                uses >= 0 &&
                uses <= enemy.artifact.uses,
            ).toBe(true);
            if (turn.outcome !== "ongoing") break;
            p = turn.practice;
          }
        }
  }
});
it("changes actual stats, equipment, timing and response to pressure", () => {
  const spec = { realm: 1, school: "blade", sect: "照霜门", temper: "bold" } as const;
  const o = ordinary(spec),
    other = ordinary({ ...spec, sect: "澄渊宗" });
  expect(other.artifact.name).not.toBe(o.artifact.name);
  expect(other.armor).toBeGreaterThan(o.armor);
  expect(ordinary({ ...spec, realm: 2 }).hp).toBeGreaterThan(o.hp);
  const game = contestCheckpoint(false, "blade");
  const plans = tempers.map((temper) => {
    const enemy = ordinary({ ...spec, temper });
    const d = spar(game, enemy).battle;
    d.turn = 2;
    d.enemy = Math.floor(d.enemy * 0.2);
    d.rival!.history = "ss";
    d.rival!.pools.focus = enemy.focus;
    return rivalIntent(d, "同道", d.maxEnemy!, enemy)!.tactic;
  });
  expect(new Set(plans)).toEqual(new Set(["finish", "counter", "shelter", "desperate"]));
});
it("replays a bout with each school without changing the save or leaking pools", () => {
  const game = contestCheckpoint(false, "blade"),
    before = JSON.stringify(game);
  for (const school of schools) {
    const enemy = ordinary({ realm: 1, school, sect: "衡璇院", temper: "patient" });
    let practice = spar(game, enemy);
    for (let i = 0; i < 12; i++) {
      const { battle: d } = practice;
      const intent = rivalIntent(d, "同道", d.maxEnemy!, enemy)!;
      expect(rivalCast(d, "同道", d.maxEnemy!, enemy)?.skill.name).toBe(intent.skill.name);
      const turn = sparTurn(game, practice, intent.skill.response)!;
      expect(turn).toEqual(sparTurn(game, practice, intent.skill.response));
      expect(turn.battle.rival!.history.at(-1)).toBe(intent.skill.response[0]);
      expect(turn.battle.rival!.pools.mana).toBeGreaterThanOrEqual(0);
      if (turn.outcome !== "ongoing") break;
      practice = turn.practice;
    }
  }
  expect(JSON.stringify(game)).toBe(before);
});
it("changes the ferry guard's actual tell and consumes his ward on a low vigor turn", () => {
  const s = foundationCombatFixture("exit", "blade", "sword");
  const d = s.foundationJourney.duel!;
  d.enemy = Math.floor(d.maxEnemy! * 0.29);
  expect(expectedMove(s)).toBe("strike");
  expect(rivalCast(d, "祝庭的渡口执卫", d.maxEnemy!)).toMatchObject({ invoke: true, tactic: "shelter" });
  const quote = foundationTurn(s, "strike")!;
  expect(quote.battle.rival!.pools.uses).toBe(0);
  expect(d.rival!.pools.uses).toBe(1);
});
it("rewards interrupting an array and a spirit beast's encirclement, and preserves mana limits", () => {
  const game = contestCheckpoint(false, "blade");
  for (const school of ["array", "beast"] as const) {
    const enemy = ordinary({ realm: 1, school, sect: "散修", temper: "careful" });
    const p = sparTurn(game, spar(game, enemy), "guard")!.practice;
    const intent = rivalIntent(p.battle, "", p.battle.maxEnemy!, enemy)!;
    expect(intent.skill.interruptible).toBe(true);
    const hit = sparTurn(game, p, intent.skill.response)!,
      miss = sparTurn(game, p, "guard")!;
    expect(hit.exchange.resultText).toContain("打断");
    expect(hit.battle.rival!.pools.focus).toBeLessThan(miss.battle.rival!.pools.focus);
    p.battle.rival.pools.mana = 0;
    expect(rivalIntent(p.battle, "", p.battle.maxEnemy!, enemy)?.tactic).toBe("rest");
  }
});
it("resumes real escort turns and rejects forged or misplaced template pools", () => {
  const p = expeditionSession(42, "sword");
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  const initial = p.state;
  expect(initial.expedition.duel!.rival!.history).toBe("");
  const quote = expeditionRound(initial, "guard")!;
  const s = dispatch(initial, { type: "expedition", action: "guard", id: "ordinary-escort" });
  expect(s.expedition.duel!.rival).toEqual(quote.battle.rival);
  const restored = migrateSave(JSON.parse(JSON.stringify(s)));
  expect(expeditionRound(restored, "strike")).toEqual(expeditionRound(s, "strike"));
  restored.expedition.duel!.rival!.pools.mana = 999;
  expect(validState(restored)).toBe(false);
  const old = structuredClone(initial);
  delete old.expedition.duel!.rival;
  const legacy = migrateSave({ ...old, version: 161 });
  expect(expeditionRound(legacy, "guard")!.battle.rival).toBeUndefined();
  for (const name of ["劫药客", "段厉 · 炼气后期", "祝庭的渡口执卫"]) {
    expect(openRival(161, name)).toEqual({});
    expect(openRival(s.version, name).rival).toBeDefined();
  }
  expect(openRival(s.version, "逆流阵眼")).toEqual({});
});
