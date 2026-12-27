// @vitest-environment happy-dom
import {createApp,h,nextTick} from "vue";
import {expect,it,vi} from "vitest";
import {styleSoundKey} from "../src/scene2d/combat/style-sound";
import {openingRun} from "../tools/opening-pace";
import {dispatch} from "../src/core";
import FirstPractice from "../src/scene2d/FirstPractice.vue";
import ExpeditionPanel from "../src/expedition/ExpeditionPanel.vue";
import {practiceLooseCart, practicePair} from "../src/scene2d/practice-pair";
import {expeditionRound} from "../src/expedition/combat";

it.each(["spring","blade","breath"] as const)("药坪 %s 护车练习与实战共享来招、招式耗灵和交手记录",main=>{
  const {practice,escort} = openingRun(main,false);
  const before = structuredClone(practice);
  const sample = practicePair(practice)!;
  const held = dispatch(escort,{type:"expedition",action:"guard",id:"hold"});
  expect(sample.first.battle).toEqual(held.expedition.duel);
  const counter = expeditionRound(held,sample.art.move,sample.counter.art)!;
  expect(sample.follow.battle).toEqual(counter.battle);
  expect(sample.follow.battle.rival?.pools.playerMana).toBe(4);
  expect(sample.ordinary.battle).toEqual(expeditionRound(held,"strike")!.battle);
  expect(practice).toEqual(before);
});

it("贯通小周天后再练护车，守势续接基础招留痕、施术则清除",()=>{
  const {practice,escort} = openingRun("spring",false);
  for (const s of [practice,escort]) s.qiJourney.cultivation.middle = true;
  const sample = practicePair({...practice,qi:120})!;
  const held = dispatch({...escort,qi:120},{type:"expedition",action:"guard",id:"hold"});
  expect(sample.first.battle.rhythm).toBe("g");
  expect(sample.first.battle).toEqual(held.expedition.duel);
  expect(sample.ordinary.battle.rhythm).toBe("gs");
  expect(sample.follow.battle).not.toHaveProperty("rhythm");
  const loose = dispatch({...escort,qi:120},{type:"expedition",action:"discern",id:"loose"});
  expect(loose.expedition.duel?.rhythm).toBe("d");
  const cast = dispatch(loose,{type:"expedition",action:"guard",art:"springBind",id:"bind"});
  expect(cast.expedition.duel).toMatchObject({ turn:2, rival:{ history:"dg", pools:{ playerMana:4 } } });
  expect(cast.expedition.duel).not.toHaveProperty("rhythm");
});

it.each([
  ["spring","springBind","借草根缚住脚踝 · 耗草 1"],
  ["blade","swordRush","借车轴封住退路"],
  ["breath","qiWave","借刀劲反震"],
] as const)("护车时 %s 的借势招只显示用途与耗草，数值留在本合推演", async (main, art, purpose) => {
  const {escort} = openingRun(main,false);
  const game = dispatch(escort,{type:"expedition",action:"guard",id:"guard-cart"});
  const app = createApp(ExpeditionPanel,{game,busy:false});
  app.mount(document.createElement("div"));
  try {
    const button = document.querySelector<HTMLButtonElement>(`[data-combat-command="${art}"]`)!;
    expect(button.textContent).toContain(purpose);
    expect(button.textContent).not.toMatch(/伤敌|承伤|伤害/);
    const forecast = [...document.querySelectorAll("details")].find(d => d.querySelector("summary")?.textContent === "本合推演")!;
    expect(forecast.open).toBe(false);
    forecast.querySelector("summary")!.click();
    await nextTick();
    expect(forecast.open).toBe(true);
    const line = [...forecast.querySelectorAll("p")].find(p => p.textContent?.includes(button.querySelector("strong")!.textContent!));
    expect(line?.textContent).toMatch(/伤害 \d+ · 承伤 0/);
  } finally {app.unmount();}
});

it("药坪先辨影会失篓，护页反推与青嶂实战承伤、草耗一致", () => {
  const {practice,escort} = openingRun("spring",false);
  const sample = practiceLooseCart(practice)!;
  const loose = dispatch(escort,{type:"expedition",action:"discern",id:"read"});
  expect(loose.expedition.cargo).toBe("scattered");
  expect(sample.first.battle).toEqual(loose.expedition.duel);
  const counter = dispatch(loose,{type:"expedition",action:"guard",id:"push"});
  expect(sample.follow.battle).toEqual(counter.expedition.duel);
  expect(sample.follow.remainingHerbs).toBe(counter.herbs);
});

it("单招借草守势能直接续练，重来可改护账页，两次不扣草",async()=>{
  const {practice} = openingRun("spring",false);
  const original = structuredClone(practice);
  const host=document.createElement("div");
  const app=createApp({render:()=>h(FirstPractice,{game:practice,busy:false,standalone:true})});
  const play = vi.fn();
  app.provide(styleSoundKey, {play, stop: vi.fn()});
  app.mount(host);
  async function click(text:string){
    const button=[...host.querySelectorAll("button")].find(b=>b.textContent?.includes(text));
    expect(button?.disabled,text).toBe(false);
    button!.click();await nextTick();
  }
  try {
    await click("借一株草，试守回气");
    await click("接第二招");
    expect(play.mock.calls).toEqual([["spring-return"]]);
    expect(host.textContent).toContain("伤敌但不回气");
    await click("青木缚形");
    expect(host.textContent).toContain("实战照此出手耗草 2 株");
    await click("重练两合");
    await click("盯住夺账");
    expect(host.textContent).toContain("阵影又向季衡探手");
    expect(host.querySelector(".practice-cart.scattered")).not.toBeNull();
    await click("护页反推");
    expect(play).toHaveBeenCalledTimes(4);
    expect(play).toHaveBeenNthCalledWith(3, "discern");
    expect(play).toHaveBeenLastCalledWith("guard");
    expect(host.textContent).toContain("实战照此出手耗草 1 株");
    expect(practice).toEqual(original);
  } finally {app.unmount();}
});
