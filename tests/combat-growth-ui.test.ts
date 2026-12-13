// @vitest-environment happy-dom
import { createApp, h } from "vue";
import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import { actionReceipt } from "../src/action-feedback";
import { dispatch } from "../src/core";
import SceneResponse from "../src/SceneResponse.vue";
import BattleSettlement from "../src/scene2d/combat/BattleSettlement.vue";

it("出战辅器就在原回执展示守势效果和新招，收回后提示停用", () => {
  const s = createCultivator("试器","wood",42);
  s.treasures.owned.bell = 1;
  s.qi = 120;
  const equip = {type:"treasure", action:{kind:"deploy",item:"bell"}} as const;
  const remove = {type:"treasure", action:{kind:"withdraw",item:"bell"}} as const;
  const n = dispatch(s,{...equip,id:"bell"});
  const end = dispatch(n,{...remove,id:"withdraw"});
  expect(n.treasures.equipped).toContain("bell");
  expect(end.treasures.equipped).not.toContain("bell");
  const a = actionReceipt(s,n,equip)!;
  const b = actionReceipt(n,end,remove)!;
  expect(a?.combatGrowth).toBeDefined();
  const root = document.createElement("div");
  const app = createApp({render: () => [a,b].map(receipt => h(SceneResponse,{ receipt, text:"" }))});
  app.mount(root);
  try {
    const rows = root.querySelectorAll(".practice-gain");
    expect(rows[0]?.textContent).toContain("守势化劲");
    expect(rows[0]?.textContent).toContain("新招 · 御器镇势");
    expect(rows[0]?.querySelector("[data-good=true]")?.textContent).toContain("承伤");
    expect(rows[1]?.textContent).toContain("停用 · 御器镇势");
  } finally { app.unmount(); }
});

it("战报首屏标明续战、同合基准和代价，不改动累计贡献", () => {
  const s = createCultivator("续战","wood",42);
  s.journey.relics.sword = 1;
  const intent = {type:"equipRelic", relic:"sword"} as const;
  const n = dispatch(s,{...intent,id:"equip"});
  const receipt = {...actionReceipt(s,n,intent)!,contribution:{
    turns:3, damage:60, entries:[], resumed:true,
    highlight:{turn:2, name:"追风连剑", move:"破绽反击", damage:12, incoming:3, healing:0, herbs:0, remaining:-3},
  }};
  const root = document.createElement("div");
  const app = createApp({render: () => h(BattleSettlement,{ receipt, nextLabel:"继续" })});
  app.mount(root);
  try {
    const line = root.querySelector(".battle-highlight")!;
    expect(line.textContent).toContain("续战第 2 合 · 追风连剑");
    expect(line.textContent).toContain("比同合破绽反击");
    expect(line.textContent).toContain("多削势 12");
    expect(line.querySelector(".cost")?.textContent).toContain("多承伤 3");
    expect(root.querySelector(".battle-contribution")?.textContent).toContain("削势 60");
  } finally { app.unmount(); }
});

it("减伤正好抵消回气损失时首屏显示余势相同，展开可看明细", () => {
  const s = createCultivator("守势","wood",42);
  s.journey.relics.vial = 1;
  const intent = {type:"equipRelic", relic:"vial"} as const;
  const n = dispatch(s,{...intent,id:"equip"});
  const receipt = {...actionReceipt(s,n,intent)!,contribution:{
    turns:1, damage:5, entries:[], resumed:false,
    highlight:{turn:1, name:"灵瓶回流", move:"守势化劲", damage:-12, incoming:-4, healing:-4, herbs:0, remaining:0},
  }};
  const root = document.createElement("div");
  const app = createApp({render: () => h(BattleSettlement,{ receipt, nextLabel:"继续" })});
  app.mount(root);
  try {
    expect(root.querySelector(".battle-highlight")!.textContent).toContain("余势相同");
    expect(root.querySelector(".battle-contribution")!.textContent).toContain("承伤 −4，回气 −4");
  } finally { app.unmount(); }
});
