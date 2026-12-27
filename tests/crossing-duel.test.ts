import { describe, expect, it } from "vitest";
import { createGame } from "../src/core";
import { crossingView } from "../src/crossing/duel";
import { gameArts } from "../src/combat/game";

function duel(main: "blade" | "spring" | "breath" | null = null) {
  const s = createGame("沈行舟", "sword", 12345, "perceptive", "male");
  s.realm = 1;
  s.herbs = 8;
  s.journey.main = main;
  s.journey.encounters.peak = {
    kind: "raider",
    attempts: 0,
    aid: "none",
    passed: false,
    lastChance: 0,
    lastRoll: 0,
    outcome: "none",
  };
  s.foundation = 10;
  return (path: Parameters<typeof crossingView>[3], preparation = 50) =>
    crossingView(s, "peak", preparation, path);
}

describe("闯阵逐合交锋", () => {
  it("上合的敌招和主修演出与下一合的预兆分离", () => {
    const run = duel("spring");
    expect(run([])?.played).toBeUndefined();
    const before = run([])!;
    const after = run(["springBind"])!;
    expect(after.played?.enemy.name).toBe(before.plan.skill.name);
    expect(after.played?.player).toMatchObject({name:"青木缚形",effect:"vine"});
    expect(after.last).toContain(after.played!.enemy.name);
    expect(run(["springBind"])?.played).toEqual(after.played);
  });
  it("同一开局，连续抢攻落败，因势变招获胜，终局后不能再出手", () => {
    const run = duel();
    const win = run(["guard", "guard", "guard", "strike"], 60)!;
    expect(win.outcome).toBe("win");
    expect(run(["strike", "strike", "strike"], 60)?.outcome).toBe("loss");
    expect(run([...win.history, "guard"], 60)).toBeNull();
    expect(run(["swordRush"])).toBeNull();
    expect(run(["guard", "guard"], 60)?.plan.skill.name).not.toBe(run([], 60)?.plan.skill.name);
  });
  it("同一乌灯客与同等准备，主修影响招式、受击、伤害与灵草", () => {
    const base = duel(),
      blade = duel("blade"),
      spring = duel("spring"),
      breath = duel("breath");
    for (const [run, id] of [
      [blade, "swordRush"],
      [spring, "springBind"],
      [breath, "qiWave"],
    ] as const) {
      expect(gameArts(run([])!.context).some((a) => a.id === id)).toBe(true);
    }
    const strike = base(["strike"])!.battle,
      guard = base(["guard"])!.battle,
      discern = base(["discern"])!.battle;
    expect(blade(["strike"])!.battle).toMatchObject({ enemy: strike.enemy - 8, hp: strike.hp - 2 });
    expect(spring(["guard"])).toMatchObject({
      battle: { enemy: guard.enemy + 2, hp: guard.hp + 7 },
      herbs: 7,
    });
    expect(breath(["discern"])!.battle).toMatchObject({ enemy: discern.enemy - 2, hp: discern.hp + 2 });
    expect(breath(["qiWave"])).toBeNull();
    expect(breath(["guard", "qiWave"])?.battle.rival?.pools.playerMana).toBe(4);
    expect(spring(["springBind"])?.herbs).toBe(7);
  });
});
