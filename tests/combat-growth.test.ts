import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { combatGrowth, strikeSample } from "../src/feedback/combat-growth";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { foundationTurn } from "../src/foundation-journey/combat";
import { recordBattleTurn } from "../src/scene2d/combat/battle-contribution";

const start = () => createCultivator("试招", "wood", 42);

it("刻纹优先试演能受益的一招，同时列出另一招的代价", () => {
  for (const id of ["sword","vial"] as const) {
    const s = start();
    s.realm = 1;
    s.journey.relics[id] = 1;
    s.journey.equipped = id;
    const n = structuredClone(s);
    if (id === "sword") n.workshop.temper.sword = "array";
    else n.workshop.temper.vial = "flow";
    const sample = combatGrowth(s,n)!;
    expect(sample.move).toBe("凝神辨影");
    expect(sample.rows.map(r => r.after-r.before)).toEqual(id === "sword" ? [40] : [10,-20]);
    expect(sample.other).toEqual([{move:"破绽反击",rows:[expect.objectContaining({
      label:id === "sword" ? "削势" : "承伤",good:false,
    })]}]);
    expect(combatGrowth(n,s)?.move).toBe("破绽反击");
  }
});

it("重铸与印珠续炼只在已出战时显示实际招式收益", () => {
  for (const id of ["sword","vial"] as const) {
    const s = start();
    s.realm = 1;
    s.journey.relics[id] = 2;
    const n = structuredClone(s);
    n.itemGrowth.reforged[id] = true;
    expect(combatGrowth(s,n)).toBeUndefined();
    s.journey.equipped = n.journey.equipped = id;
    const sample = combatGrowth(s,n)!;
    expect(sample.move).toBe(id === "sword" ? "破绽反击" : "守势化劲");
    expect(sample.rows.map(r => r.after-r.before)).toEqual(id === "sword" ? [30] : [-20]);
  }
  for (const item of ["tideSeal","spiritPearl"] as const) {
    const s = start();
    s.realm = 2;
    s.outerSea.seal = s.outerSea.attuned = s.conclave.attuned = true;
    s.conclave.depth = 2;
    const n = structuredClone(s);
    n.itemGrowth.golden[item === "tideSeal" ? "seal" : "pearl"] = true;
    expect(combatGrowth(s,n)).toBeUndefined();
    s.treasures.artifacts = n.treasures.artifacts = [item];
    const sample = combatGrowth(s,n)!;
    expect(sample.move).toBe(item === "tideSeal" ? "守势化劲" : "凝神辨影");
    expect(sample.rows.map(r => r.after-r.before)).toEqual([-300]);
  }
});

it("换剑给出同招收益与护体损失，保留已有招式的其他来源", () => {
  const s = start();
  s.journey.relics.sword = s.journey.relics.vial = 1;
  s.journey.equipped = "vial";
  const intent = {type:"equipRelic", relic:"sword"} as const;
  const n = dispatch(s, {...intent,id:"sword"});
  const copy = structuredClone(n);
  const sample = actionReceipt(s,n,intent)!.combatGrowth!;
  expect(sample.gained).toContain("追风连剑");
  expect(sample.lost).toContain("灵瓶回流");
  expect(sample.rows.map(row => [row.label, row.good])).toEqual([["削势",true],["承伤",false]]);
  expect(n).toEqual(copy);
  s.journey.main = n.journey.main = "blade";
  expect(combatGrowth(s,n)!.gained).toEqual([]);
});

it("仅入袋、未装配研修、普通月份与身死不冒领战力", () => {
  const s = start(), n = structuredClone(s);
  n.journey.known = ["blade"];
  n.journey.relics.sword = 1;
  n.growth.training.blade = 1;
  n.month++;
  expect(combatGrowth(s,n)).toBeUndefined();
  n.journey.main = "blade";
  n.status = "dead";
  expect(combatGrowth(s,n)).toBeUndefined();
});

it("澄息转修如实显示护体、原招式停用与代价，研修通达按境界折算", () => {
  const s = start();
  s.realm = 2;
  s.journey.main = "blade";
  s.growth.training.blade = 1;
  const n = structuredClone(s);
  n.growth.training.blade = 2;
  const damage = combatGrowth(s,n)!.rows[0]!;
  expect(damage.after - damage.before).toBe(200);
  const clear = structuredClone(s);
  clear.outerSea.method = "clear";
  const sample = combatGrowth(s,clear)!;
  expect(sample.lost).toContain("追风连剑");
  expect(sample.rows.map(row => row.good)).toEqual([false,true]);
});

it("三个大境界使用同一式破绽反击展示破境前后削势", () => {
  const s = start();
  for (const realm of [1,2,3] as const) {
    const n = {...s,realm};
    const sample = combatGrowth(s,n)!;
    expect(sample.rows).toEqual([{label:"削势", before:strikeSample(s), after:strikeSample(n), good:true}]);
    expect(strikeSample(n)).toBeGreaterThan(strikeSample(s));
    s.realm = realm;
  }
});

it("关键一合比较本回合基础招式，实扣封顶时不虚报增伤", () => {
  const s = foundationCombatFixture("deer","blade","sword");
  const intent = {type:"foundationJourney",action:{kind:"move",move:"strike",art:"swordRush"}} as const;
  const base = foundationTurn(s,"strike")!, cast = foundationTurn(s,"strike","swordRush")!;
  const result = recordBattleTurn(undefined,s,intent,false)!;
  expect(result.highlight).toMatchObject({name:"追风连剑", turn:1, move:"破绽反击",
    damage:cast.damage-base.damage, incoming:cast.incoming-base.incoming});
  s.foundationJourney.duel!.enemy = 1;
  expect(recordBattleTurn(undefined,s,intent,false)!.highlight).toBeUndefined();
  expect(recordBattleTurn(result,s,intent,false)!.highlight).toEqual(result.highlight);
});

it("防守招式保留少削势、少承伤与回气的实际差值", () => {
  const s = foundationCombatFixture("deer","spring","vial");
  const intent = {type:"foundationJourney",action:{kind:"move",move:"guard",art:"vialStream"}} as const;
  const base = foundationTurn(s,"guard")!, cast = foundationTurn(s,"guard","vialStream")!;
  const highlight = recordBattleTurn(undefined,s,intent,false)!.highlight!;
  expect(highlight.damage).toBeLessThan(0);
  expect(highlight.damage).toBe(cast.damage-base.damage);
  expect(highlight.incoming).toBe(cast.incoming-base.incoming);
  expect(highlight.healing).toBe(cast.healing-base.healing);
  expect(highlight.remaining).toBe(cast.battle.hp-base.battle.hp);
  expect(highlight.herbs).toBe(cast.herbs-base.herbs);
});
