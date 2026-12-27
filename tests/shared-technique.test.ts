import { expect, it } from "vitest";
import { applyCombatArt, type ArtContext } from "../src/combat/arts";
import { duelCast, duelExchange, startDuelPools, type DuelSkill } from "../src/combat/duel";
import { manualCast, prepareManual } from "../src/combat/manual-arts";
import { contestStyles } from "../src/sect-contest/styles";

const base: ArtContext = {
  main: null,
  mainActive: true,
  tools: [],
  opponent: "human",
  herbs: 8,
  previous: "guard",
  tell: "discern",
};

it.each([
  ["swordRush", "blade", 28, 25],
  ["springBind", "spring", 13, 12],
  ["qiWave", "breath", 33, 22],
] as const)("同一招 %s 交给另一方时，攻守、招式动作和耗灵一致", (id, main, damage, incoming) => {
  const skill: DuelSkill = { ...prepareManual(id, base, 20, 20), response: "strike", score: () => 10 };
  const style = { ...contestStyles[0]!, armor: 0, skills: [skill] };
  const plan = { style, skill, pools: startDuelPools(style) };
  const player = applyCombatArt({ ...base, main }, id, 20, 20);
  expect(player).toMatchObject({ damage, incoming });
  const result = duelExchange(
    plan,
    { enemy: 100, hp: 100, turn: 0 },
    { move: "discern", answered: false, intercept: false },
    ({ power, armor }) => ({
      damage: 20 - armor,
      incoming: 20 + power,
      note: "",
      healing: 0,
      herbs: 0,
    }),
  )!;
  expect([result.incoming, result.damage]).toEqual([player.damage, player.incoming]);
  expect(result.dueling.mana).toBe(style.mana - 2);
  expect(duelCast(plan)).toEqual(manualCast(main, "", id));
});

it("借招不授主修，法宝和不相符的基础招不触发主修", () => {
  expect(manualCast(null, "strike", "swordRush")).toMatchObject({ gesture: "thrust", technique: undefined });
  expect(manualCast("spring", "guard", "bellWard")).toBeUndefined();
  expect(manualCast("blade", "guard")).toBeUndefined();
  expect(manualCast("spring", "guard")).toMatchObject({ intensity: "light", effect: "vine" });
});

it("温序的双流交织、续炉息和双流合璧各有起手，回灵时收势", () => {
  const style = contestStyles[1]!;
  const cast = (name: string) => duelCast({ style, skill: style.skills.find((s) => s.name === name)! });
  expect(cast("双流交织")).toMatchObject({ gesture: "inscribe", effect: "current" });
  expect(cast("续炉息")).toMatchObject({ gesture: "gather", effect: "vine" });
  expect(cast("双流合璧")).toMatchObject({ gesture: "gather", effect: "twins" });
  expect(duelCast({ style: contestStyles[2]!, skill: contestStyles[2]!.skills.at(-1)! })).toMatchObject({
    gesture: "gather",
    intensity: "light",
  });
});
