import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import InventoryPanel from "../src/InventoryPanel.vue";
import InjuryImpact from "../src/InjuryImpact.vue";
import GrowthPreview from "../src/GrowthPreview.vue";
import CombatGrowth from "../src/feedback/CombatGrowth.vue";
import { actionReceipt } from "../src/action-feedback";
import { dispatch, type Intent } from "../src/core";
it("刻纹前直接看辨影收益与反击代价，落炉后同招对照显示前后值", () => {
  const s = createGame("试纹","wood",42);
  s.realm = 1;
  s.stones = 1000;
  s.workshop.iron = 2;
  s.study = 4;
  s.journey.equipped = "vial";
  s.journey.relics.vial = 1;
  const intent = {type:"workshop",order:{relic:"vial",temper:"flow",method:"craft"}} as const;
  const n = dispatch(s,{...intent,id:"flow"});
  expect(n.workshop.temper.vial).toBe("flow");
  const sample = actionReceipt(s,n,intent)!.combatGrowth!;
  const host = document.createElement("div");
  const app = createApp({render: () => [
    h(GrowthPreview,{game:s,request:{kind:"temper",id:"vial",temper:"flow"},compact:true}),
    h(CombatGrowth,{sample}),
  ]});
  app.mount(host);
  try {
    for (const trial of [host.querySelector("summary")!,host.lastElementChild!]) {
      expect(trial.textContent).toContain("试演 · 凝神辨影");
      expect(trial.textContent).toContain("削势 +10");
      expect(trial.textContent).toContain("承伤 −20");
      expect(trial.textContent).toContain("破绽反击");
      expect(trial.querySelector("[data-good=false]")?.textContent).toContain("承伤 +10");
    }
    expect(host.querySelector("summary .practice-range")).toBeNull();
    expect(host.lastElementChild?.querySelector(".practice-range")?.textContent)
      .toBe(`${sample.rows[0]!.before} → ${sample.rows[0]!.after}`);
  } finally { app.unmount(); }
});
it("selecting equipment is read-only; equipping refreshes the comparison", async () => {
  const s = createGame("试装", "wood", 42);
  s.journey.relics.sword = s.journey.relics.vial = 1;
  s.journey.equipped = "vial";
  const state = shallowRef(s),
    host = document.createElement("div");
  let calls = 0;
  const app = createApp({
    render: () =>
      h(InventoryPanel, {
        game: state.value,
        busy: false,
        onAct: (intent: Intent) => {
          state.value = dispatch(state.value, {
            ...intent,
            id: `equip-${++calls}`,
          });
        },
      }),
  });
  app.mount(host);
  try {
    [...host.querySelectorAll("button")]
      .find((b) => b.textContent?.includes("听松灵剑"))!
      .click();
    await nextTick();
    expect(calls).toBe(0);
    expect(host.textContent).toContain("不生效");
    expect(host.textContent).toContain("交锋基础伤害");
    const equip = [
      ...host.querySelectorAll<HTMLButtonElement>(".item-detail button"),
    ].find((b) => b.textContent?.trim() === "装备")!;
    equip.click();
    await nextTick();
    expect(calls).toBe(1);
    expect(state.value.journey.equipped).toBe("sword");
    expect(host.textContent).toContain("当前已装备");
  } finally {
    app.unmount();
  }
});
it("injury actions honor locks and disappear after actual healing", async () => {
  const s = createGame("养伤", "wood", 42);
  s.injury = 2;
  s.growth.medicines.healing = 1;
  const state = shallowRef(s),
    busy = shallowRef(true),
    host = document.createElement("div");
  let calls = 0;
  const app = createApp({
    render: () =>
      h(InjuryImpact, {
        game: state.value,
        busy: busy.value,
        onAct: (intent: Intent) => {
          state.value = dispatch(state.value, {
            ...intent,
            id: `heal-${++calls}`,
          });
        },
      }),
  });
  app.mount(host);
  try {
    expect([...host.querySelectorAll("button")].every((b) => b.disabled)).toBe(
      true,
    );
    busy.value = false;
    await nextTick();
    expect(host.textContent).toContain("不恢复正在交锋中的气势");
    [...host.querySelectorAll("button")]
      .find((b) => b.textContent?.includes("服回春散"))!
      .click();
    await nextTick();
    expect(calls).toBe(1);
    expect(state.value.injury).toBe(0);
    expect(host.querySelector('[aria-label="伤势影响"]')).toBeNull();
  } finally {
    app.unmount();
  }
});
