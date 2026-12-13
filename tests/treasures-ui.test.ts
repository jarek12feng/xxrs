import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import {
  dispatch,
  validState,
  type Intent,
} from "../src/core";
import TreasurePanel from "../src/treasures/TreasurePanel.vue";

it.each([
  ["bell", "镇岳钟", "守势", "承伤 −30"],
  ["cord", "缚风索", "反击", "承伤 −30"],
  ["mirror", "照隙镜", "辨影", "伤害 +30"],
] as const)("%s 试器可重试，按精炼品阶显示本器所得，不结算资源或年月", async (item, name, move, gain) => {
  const s = createGame("试器", "wood", 42);
  s.realm = 1;
  s.treasures.owned[item] = 2;
  s.treasures.equipped = [item];
  const before = structuredClone(s);
  const host = document.createElement("div");
  const app = createApp(TreasurePanel, { game: s, busy: false, onAct: () => { throw new Error("试器不发送命令"); } });
  app.mount(host);
  try {
    const trial = host.querySelector<HTMLElement>(`[aria-label="${name}试器"]`)!;
    const actions = [...trial.querySelectorAll("button")];
    actions.find(b => !b.textContent?.includes(move))!.click();
    await nextTick();
    expect(trial.querySelector("output")?.textContent).not.toContain(gain);
    actions.find(b => b.textContent?.includes(move))!.click();
    await nextTick();
    expect(trial.querySelector("output")?.textContent).toContain(gain);
    expect(s).toEqual(before);
  } finally { app.unmount(); }
});

it("御器容量不足显示具体原因，凝神后双辅器可共存并逐件收回", async () => {
  const s=createGame("兼御","wood");
  s.month=4;s.age=196;s.story.stage="waiting";s.qi=120;
  s.journey.relics.sword=1;s.journey.equipped="sword";
  s.treasures.owned.bell=s.treasures.owned.cord=1;
  const state=shallowRef(s),host=document.createElement("div");let serial=0;
  const app=createApp({render:()=>h(TreasurePanel,{game:state.value,busy:false,onAct:(i:Intent)=>{
    state.value=dispatch(state.value,{...i,id:`control-ui-${++serial}`});
    expect(validState(state.value)).toBe(true);
  }})});
  app.mount(host);
  const card=(name:string)=>[...host.querySelectorAll("article")].find(el=>el.textContent?.includes(name))!;
  const button=(name:string,label:string)=>[...card(name).querySelectorAll("button")].find(el=>el.textContent?.includes(label))!;
  try {
    button("镇岳钟","装配辅器").click();await nextTick();
    expect(host.textContent).toContain("御器 4/5");
    expect(button("缚风索","装配辅器").disabled).toBe(true);
    expect(card("缚风索").textContent).toContain("御器需神识容量 6");
    expect(card("缚风索").textContent).toContain("还差 1");
    expect(card("镇岳钟").textContent).toContain("收回后器物基础修正差值");
    state.value=dispatch(state.value,{id:"meditate-ui",type:"advance",activity:"meditate",months:3});await nextTick();
    expect(button("缚风索","装配辅器").disabled).toBe(false);
    button("缚风索","装配辅器").click();await nextTick();
    expect(host.textContent).toContain("御器 6/6");
    expect(state.value.treasures.equipped).toEqual(["bell","cord"]);
    button("镇岳钟","收回此器").click();await nextTick();
    expect(state.value.treasures.equipped).toEqual(["cord"]);
    expect(host.textContent).toContain("御器 4/6");
  } finally {app.unmount();}
});

it("专御改为辅器时展示净收益，取药阶段按钮禁用", async () => {
  const { outerSeaCheckpoint } = await import("../tools/outer-sea-checkpoint");
  const s = outerSeaCheckpoint(); s.sense = 18; s.treasures.owned.bell = 1;
  const state = shallowRef(s), host = document.createElement("div");
  const app = createApp({render:()=>h(TreasurePanel,{game:state.value,busy:false})});
  app.mount(host);
  try {
    const card = [...host.querySelectorAll("article")].find(el=>el.textContent?.includes("镇岳钟"))!;
    expect(card.textContent).toContain("反击伤害 -300、承伤 +100");
    expect(card.textContent).toContain("守势伤害 -200、承伤 -100");
    state.value = {...state.value, goldenCore:{...state.value.goldenCore, expedition:"prepared"}};
    await nextTick();
    expect([...host.querySelectorAll("button")].find(el=>el.textContent?.includes("收回主器"))!.disabled).toBe(true);
    expect([...card.querySelectorAll("button")].find(el=>el.textContent?.includes("装配辅器"))!.disabled).toBe(true);
  } finally { app.unmount(); }
});

it("潮纹剑出战和收回均比较连招与专御，不把已温养的剑说成待争的剑胚", async () => {
  const s = createGame("潮生", "wood", 42);
  s.realm = 2;
  s.sense = 30;
  s.itemGrowth.golden.blade = "attuned";
  const state = shallowRef(s);
  const host = document.createElement("div");
  const app = createApp({render: () => h(TreasurePanel, {game: state.value, busy: false})});
  app.mount(host);
  const blade = () => [...host.querySelectorAll("article")].find(el => el.querySelector("h4")?.textContent === "潮纹剑")!;
  try {
    expect(blade().textContent).not.toContain("争胚");
    expect(blade().textContent).toContain("反击伤害 +500、承伤 -100");
    expect(blade().textContent).toContain("守势或辨影后正确反击：伤害 +1500、承伤 +100");
    expect(s.treasures.artifacts).toEqual([]);
    state.value = { ...s, treasures: { ...s.treasures, artifacts: ["tideBlade"] } };
    await nextTick();
    expect(blade().textContent).toContain("收回后器物基础修正差值");
    expect(blade().textContent).toContain("守势或辨影后正确反击：伤害 -1500、承伤 -100");
    expect(blade().textContent).not.toContain("出战法宝");
    const seal = () => [...host.querySelectorAll("article")].find(el => el.querySelector("h4")?.textContent === "镇潮印")!;
    state.value = { ...s, outerSea: { ...s.outerSea, cleared: 1 } };
    await nextTick();
    expect(seal().textContent).toContain("分取镇潮印");
    state.value = { ...s, outerSea: { ...s.outerSea, cleared: 1, reward: "manual", manual: true } };
    await nextTick();
    expect(seal().textContent).toContain("须先取回内府记录");
  } finally { app.unmount(); }
});
