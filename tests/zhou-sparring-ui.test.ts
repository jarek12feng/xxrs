// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { foundationExchange } from "../src/foundation-journey/combat";
import { practiceExchange, practiceView, startZhouPractice } from "../src/foundation-journey/zhou-sparring";

it("在周雁回首胜后练她的回风剑，换招、结束与再来都不写入正式角色", async () => {
  const original = createCultivator("回锋复练", "wood", 42);
  original.realm = 1;
  original.journey.main = "blade";
  original.growth.training.blade = 2;
  original.foundationJourney.cultivation = 220;
  const game = shallowRef(original);
  const actions: unknown[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({render: () => h(FoundationPanel, {game:game.value, mode:"board", busy:false, onAct:a => actions.push(a)})});
  const click = async (part:string) => {
    const button = Array.from(host.querySelectorAll("button")).find(b => (b.getAttribute("aria-label") ?? b.textContent)?.includes(part));
    expect(button,part).toBeDefined();
    button!.click();
    await nextTick();
  };
  app.mount(host);
  try {
    expect(host.querySelector('[data-hotspot="zhou-practice"]')).toBeNull();
    const won = structuredClone(original);
    won.foundationJourney.board.wins.push("rank1","rank2");
    won.foundationJourney.won.push("rank1","rank2");
    const saved = structuredClone(won);
    game.value = won;
    await nextTick();
    await click("周雁回 · 松下试剑");
    expect(host.querySelector(".npc-speech")?.textContent).toContain("我还惦记着你赢我那一招");
    await click("与周雁回复练");
    const incoming = () => host.querySelector(".rival-read summary")?.textContent;
    const opening = incoming();
    expect(opening).toContain("试风");
    expect(opening).toContain("你 6/6");
    await click("功法与御器");
    await click("追风连剑");
    expect(host.textContent).toContain("第二剑赶在后脚落地");
    expect(incoming()).toContain("回锋");
    expect(incoming()).toContain("归雁环");
    expect(incoming()).toContain("你 4/6");
    await click("收剑歇手");
    expect(actions).toEqual([]);
    expect(game.value).toEqual(saved);
    await click("与周雁回复练");
    expect(host.textContent).toContain("第 1 合");
    expect(incoming()).toBe(opening);
    await click("功法与御器");
    await click("追风连剑");
    await click("追风连剑");
    const end = host.querySelector(".spar-end")?.textContent;
    expect(end).toContain("回锋正对你的空门");
    expect(end).toContain("归雁环发动");
    expect(end).toContain("退回石线");
    await click("回到试剑石台");
    expect(host.querySelector('[data-hotspot="zhou-practice"]')).toBeTruthy();
    expect(actions).toEqual([]);
    expect(game.value).toEqual(saved);
  } finally {
    app.unmount();host.remove();
  }
});

it("练习按真实守势结算和暂扣练习草药，下一轮用量不能透支", () => {
  const source = createCultivator("春草", "wood", 42);
  source.realm = 1;
  source.journey.main = "spring";
  source.herbs = 1;
  const before = structuredClone(source);
  const first = practiceView(source,startZhouPractice(source));
  const predicted = foundationExchange(first,"guard")!;
  const next = practiceExchange(first,"guard")!;
  expect(next.exchange.herbs).toBe(predicted.herbs);
  expect(next.practice.herbs).toBe(0);
  const final = practiceExchange(practiceView(source,next.practice),"guard")!;
  expect(final.exchange.herbs).toBe(0);
  expect(source).toEqual(before);
});

it("败退后可按最后一合的步法拆一招，正式重赛仍走报名命令", async () => {
  const s = createCultivator("石线", "wood", 42);
  s.realm = 1;
  s.age = 300;
  s.stones = 80;
  s.foundationJourney.won.push("rank1");
  const board = s.foundationJourney.board;
  board.wins.push("rank1");
  board.losses = 1;
  board.last = "第 2 合：伤敌 130，承伤 450。本场败退，伤势 +2。";
  const saved = structuredClone(s);
  const actions: unknown[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({render: () => h(FoundationPanel, {game:s, mode:"board", busy:false, onAct:a => actions.push(a)})});
  const click = async (label: string) => {
    const button = Array.from(host.querySelectorAll("button")).find(b => b.textContent?.includes(label));
    expect(button, label).toBeDefined();
    button!.click();
    await nextTick();
  };
  app.mount(host);
  try {
    await click("拆第 2 合");
    await click("守势");
    expect(host.textContent).toContain("她的回锋压在护手上");
    expect(host.querySelector(".combat-bar")).toBeNull();
    await click("回到试剑石台");
    expect(actions).toEqual([]);
    expect(s).toEqual(saved);
    await click("再上试剑榜");
    expect(actions).toEqual([{type:"foundationJourney", action:{kind:"battle",battle:"rank2"}}]);
  } finally {
    app.unmount();
    host.remove();
  }
});
