import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { duelArtCost } from "../src/combat";
import { rivalCast, rivalIntent } from "../src/combat/rivals";
import { enterTrial, trialArts, trialTurn } from "../src/ascendant-trial/duel";
import { replay, stroke, tell } from "../src/retreat-rift/encounter";
import { resume } from "../src/retreat-rift/rules";
import { lastExchange } from "../src/retreat-rift/review";
import { beforeCrossing } from "./legacy-world";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import late from "../docs/nascent-journey-20261120/normal-month3853.json";

it("三境各异兽独立择招，机关沿用原来势，预览和同合换招不会改变敌招", () => {
  const beasts = new Set<string>();
  for (const [realm, game] of [[1, mistCheckpoint()], [2, conclaveCheckpoint()], [3, migrateSave(late)]] as const) {
    for (const seed of [1, 2, 3]) {
      const run = replay(game, realm, seed, [], game.herbs)!;
      const { battle, enemy } = run;
      const cast = rivalCast(battle, enemy.name, battle.maxEnemy!);
      if (["沉海阵枢", "镇劫天印"].includes(enemy.name)) {
        expect(battle.rival).toBeUndefined();
        expect(cast).toBeUndefined();
        continue;
      }
      beasts.add(enemy.name);
      expect(cast?.style.school, enemy.name).toBe("wild");
      const initial = structuredClone(battle);
      const reply = stroke(game, run, tell(run))!;
      expect(reply.line).toContain(cast!.skill.name);
      expect(stroke(game, run, "guard")!.line).toContain(cast!.skill.name);
      expect(reply.battle.rival?.pools).toMatchObject({ focus: 1, mana: battle.rival!.pools.mana - 1 });
      expect(battle).toEqual(initial);
      expect(replay(game, realm, seed, [tell(run)], game.herbs)).toEqual(reply);
    }
  }
  expect(beasts.size).toBe(7);
});

it("异象仅保存路径，升级前已开战的异象继续原规则", () => {
  const start = mistCheckpoint();
  const step = tell(resume(start)!.run);
  const now = dispatch(start, { type: "rift", id: "rift-open", action: { index: 0, step } });
  expect(now.rift).toMatchObject({ phase: "active", rules: 13 });
  expect(validState(now)).toBe(true);
  expect(resume(migrateSave(JSON.parse(JSON.stringify(now))))!.run).toEqual(resume(now)!.run);
  expect(resume(now)!.run.battle.rival?.history).toBe(step[0]);
  expect(lastExchange(now)?.compare(step)?.battle).toEqual(resume(now)!.run.battle);
  const snapshot = { ...beforeCrossing(now), version: 163 };
  expect(() => migrateSave(snapshot)).toThrow();
  const old = migrateSave({ ...snapshot, rift: { ...now.rift, rules: 9 } });
  expect(resume(old)!.run.battle.rival).toBeUndefined();
});

it("灵虺会缠住出招的手腕，同样追击，吞潮玄螈会借浪卸力", () => {
  const game = conclaveCheckpoint();
  // Both openings punish strike. A correct first read would invite disruption instead.
  for (const seed of [1, 6]) {
    const run = replay(game, 2, seed, ["strike"], game.herbs)!;
    const { battle, enemy } = run;
    const plan = rivalIntent(battle, enemy.name, battle.maxEnemy!);
    expect(plan?.tactic).toBe("counter");
    const miss = stroke(game, run, tell(run) === "guard" ? "discern" : "guard")!;
    const parry = stroke(game, run, tell(run))!;
    if (enemy.name === "逐浪灵虺") {
      expect(miss.battle.rival?.pools.playerMana).toBe(5);
      expect(miss.line).toContain("扰乱施法");
    } else {
      expect(enemy.name).toBe("吞潮玄螈");
      expect(miss.battle.rival?.pools.playerMana).toBe(6);
      expect(plan?.skill.block).toBe(3);
    }
    expect(parry.battle.rival?.pools.playerMana).toBe(6);
  }
});

it("墨螈会追击，灵力耗尽须回灵，锁天阵枢没有体力与凶性", () => {
  const game = conclaveCheckpoint();
  const start = enterTrial(game, "jade");
  const art = trialArts(game, start).find(a => !a.error)!;
  const cast = trialTurn(game, start, art.id)!;
  expect(cast.battle.rival?.pools.playerMana).toBe(6 - duelArtCost(art.id));
  const next = trialTurn(game, start, "strike")!;
  expect(rivalIntent(next.battle, "守砚墨螈", next.battle.maxEnemy!)?.tactic).toBe("counter");
  const dry = structuredClone(start);
  dry.battle.rival!.pools.playerMana = 0;
  expect(trialArts(game, dry).find(a => a.id === art.id)?.error).toContain("灵力不足");
  expect(trialTurn(game, dry, art.id)).toBeNull();
  expect(trialTurn(game, dry, "discern")?.battle.rival?.pools.playerMana).toBe(1);
  expect(enterTrial(game, "sky").battle.rival).toBeUndefined();
});
