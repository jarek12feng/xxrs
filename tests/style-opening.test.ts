import { expect, it } from "vitest";
import { combatArts, combatArtSetupError, combatArtHerbs, type CombatArt } from "../src/combat/arts";
import { moves, type Move, type TurnExchange } from "../src/combat/types";
import { openingProblem } from "../src/combat/auto-plan";
import { styleOpening } from "../src/combat/style-opening";
import type { CombatOption } from "../src/scene2d/combat/CombatBar.vue";

function option(id: CombatArt | Move, previous = "", forecast: Partial<TurnExchange> = {}): CombatOption {
  const art = Object.hasOwn(combatArts, id) ? id as CombatArt : undefined;
  const error = art && combatArtSetupError(art, previous);
  const label = art ? combatArts[art].name : moves[id as Move];
  if (error) return { id, label, detail: error, disabled: true };
  return { id, label, forecast: { damage: 18, incoming: 8, healing: 0, herbs: art ? combatArtHerbs(art) : 0, ...forecast } };
}

it("同样的招式随主修择路，能预排下一合才解锁的法宝、气刃", () => {
  const options = [option("guard"), option("discern"), option("mirrorRay"), option("swordRush"), option("tideCut"),
    option("bellWard"), option("qiWave"), option("springBind"), option("vialStream")];
  const before = structuredClone(options);
  const sword = styleOpening("blade", options, "", 2);
  const breath = styleOpening("breath", options, "", 2);
  const spring = styleOpening("spring", options, "", 2);
  expect(sword?.ids).toEqual(["mirrorRay", "tideCut", ""]);
  expect(sword?.reason).toContain("露隙");
  expect(breath?.ids).toEqual(["bellWard", "qiWave", ""]);
  expect(breath?.reason).toContain("重压");
  expect(spring).toMatchObject({ ids: ["springBind", "mirrorRay", "vialStream"], cost: 2 });
  expect(spring?.reason).toContain("妖兽");
  for (const suggestion of [sword, breath, spring]) expect(openingProblem(suggestion!.ids, "")).toBe("");
  expect(options).toEqual(before);
});

it("已有守势或辨势直接接招，不连用受限器物", () => {
  expect(styleOpening("breath", [option("guard"), option("qiWave", "guard")], "guard", 0)?.ids)
    .toEqual(["qiWave", "", ""]);
  expect(styleOpening("blade", [option("discern"), option("swordRush"), option("mirrorRay", "discern")], "discern", 0)?.ids)
    .toEqual(["swordRush", "", ""]);
  expect(styleOpening("blade", [option("tideCut", "guard"), option("swordRush")], "guard", 0)?.reason)
    .toContain("护身");
  expect(styleOpening("blade", [option("discern"), option("swordRush")], "strike", 0)?.ids)
    .toEqual(["discern", "swordRush", ""]);
});

it("长春分清牵制与回气，按本合实际耗草及后手确定费用缩短起手", () => {
  const tools = [option("springBind"), option("windSnare", "discern"), option("vialStream")];
  const limited = styleOpening("spring", tools, "discern", 1);
  expect(limited).toMatchObject({ ids: ["springBind", "windSnare", ""], cost: 1 });
  expect(limited?.reason).toContain("不回");
  const dry = styleOpening("spring", [option("guard"), ...tools], "discern", 0);
  expect(dry).toMatchObject({ ids: ["guard", "windSnare", ""], cost: 0 });
  const heal = styleOpening("spring", [option("guard", "", { healing: 7, herbs: 1 }), option("springBind")], "", 1);
  expect(heal).toMatchObject({ ids: ["guard", "", ""], cost: 1 });
  expect(heal?.reason).toContain("回气 7");
});

it("没有可用主修或前提不明时不给假连招，不推荐预警、败退、无预估的起手", () => {
  const start = option("guard"), wave = option("qiWave");
  for (const main of [null, "unknown", "blade", "breath"]) expect(styleOpening(main, [start], "", 3)).toBeNull();
  expect(styleOpening("breath", [start, { ...wave, detail: "尚未装配相应功法或出战器物" }], "", 3)).toBeNull();
  for (const unsafe of [{ ...start, warning: "危险" }, { ...start, forecast: undefined },
    { ...start, forecast: { ...start.forecast!, outcome: "loss" as const } }]) {
    expect(styleOpening("breath", [unsafe, wave], "", 2)).toBeNull();
  }
});

it("能当合取胜便直接出剑，长春按实扣气势在牵制与回气间取舍", () => {
  const sword = option("swordRush");
  sword.forecast!.outcome = "win";
  expect(styleOpening("blade", [sword, option("discern")], "", 0)?.ids).toEqual(["swordRush", "", ""]);
  const guard = option("guard", "", { incoming: 12, healing: 6, herbs: 1 });
  const strongBind = option("springBind", "", { incoming: 3 });
  const weakBind = option("springBind", "", { incoming: 10 });
  expect(styleOpening("spring", [strongBind, guard], "", 1)?.ids[0]).toBe("springBind");
  expect(styleOpening("spring", [weakBind, guard], "", 1)?.ids[0]).toBe("guard");
});
