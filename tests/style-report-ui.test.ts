// @vitest-environment happy-dom
import { createApp, h } from "vue";
import { expect, it } from "vitest";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { foundationTurn } from "../src/foundation-journey/combat";
import { recordBattleTurn } from "../src/scene2d/combat/battle-contribution";
import BattleSettlement from "../src/scene2d/combat/BattleSettlement.vue";
import type { ActionReceipt } from "../src/action-feedback";

it.each([
  ["blade","strike","swordRush","连剑最高削势"],
  ["spring","guard",undefined,"回气"],
  ["breath","discern","qiWave","气刃 1 次"],
] as const)("%s 的战报按实际出招顺序复盘，显示本场特点", (main,move,art,feature) => {
  const s = foundationCombatFixture("snow",main,"vial");
  const first = recordBattleTurn(undefined,s,{type:"foundationJourney",action:{kind:"move",move:"guard"}},true)!;
  const guard = foundationTurn(s,"guard")!;
  s.foundationJourney.duel = {...s.foundationJourney.duel!,...guard.battle,effect:"guard"};
  s.herbs = guard.remainingHerbs;
  const last = foundationTurn(s,move,art)!;
  const contribution = recordBattleTurn(first,s,{type:"foundationJourney",action:{kind:"move",move,art}},true)!;
  const receipt = {title:"试招",ritual:null,notes:[],changes:[],months:0,tone:"success",next:"",cost:"",contribution} satisfies ActionReceipt & {contribution:typeof contribution};
  const root = document.createElement("div");
  const app = createApp({render: () => h(BattleSettlement,{receipt,nextLabel:"继续"})});
  document.body.appendChild(root);
  app.mount(root);
  try {
    const summary = root.querySelector(".battle-contribution summary")!.textContent!;
    expect(summary).toContain("续战 2 合");
    const disclosure = root.querySelector<HTMLDetailsElement>(".battle-contribution")!;
    const sheet = disclosure.querySelector("dialog")!;
    expect(sheet.open).toBe(false);
    disclosure.open = true;
    disclosure.dispatchEvent(new Event("toggle"));
    expect(sheet.open).toBe(true);
    const report = sheet.textContent!;
    expect(summary).not.toContain(feature);
    expect(report).toContain(feature);
    expect(root.querySelector(".gear-report summary")?.textContent).toContain("比徒手");
    if (main==="blade") expect(report).toContain("连剑最高削势 "+last.damage);
    if (main==="spring") expect(report).toContain("回气 "+(guard.healing+last.healing));
    const steps = root.querySelectorAll("[aria-label=实际出招顺序] li");
    expect(steps).toHaveLength(2);
    expect(steps[0]!.textContent).toContain("守势化劲");
    expect(steps[1]!.textContent).toContain(contribution.entries[contribution.entries.length-1]!.name);
    expect(first.turns).toBe(1);
    sheet.querySelector("button")!.click();
    expect(sheet.open).toBe(false);
    expect(disclosure.open).toBe(false);
  } finally { app.unmount(); root.remove(); }
});
