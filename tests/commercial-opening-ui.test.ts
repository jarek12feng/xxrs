import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { openingGuide } from "../src/opening-guide";
import { dispatch, migrateSave, type Intent } from "../src/core";
import RoadPanel from "../src/RoadPanel.vue";
import commissionSave from "./fixtures/road-market-commission.json";
import {
  journeyCheckpoint,
  journeyPlayer,
} from "../tools/foundation-journey-checkpoint";
it("first earned main technique takes priority over another conversation, without equipping automatically", () => {
  const s = createGame("新玩家", "sword", 2654435761);
  s.adventure.step = "done";
  s.journey.learning.book = true;
  s.journey.known = ["blade"];
  const before = structuredClone(s);
  expect(openingGuide(s)?.action).toBe("skills");
  expect(openingGuide(s)?.label).toBe("装配第一册功法");
  expect(s).toEqual(before);
});

it("opens the actual first road from the same market inspector after a technique pays off", async () => {
  const view = shallowRef(dispatch(migrateSave(commissionSave), {
    type: "learning", choice: "spring", equip: true, id: "early-learn",
  }));
  const host = document.body.appendChild(document.createElement("div"));
  let serial = 0;
  const app = createApp({
    render: () => h(RoadPanel, {
      game: view.value,
      busy: false,
      onAct: (intent: Intent) => { view.value = dispatch(view.value, { ...intent, id: `early-road-${++serial}` }); },
    }),
  });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="person"]')!.click();
    await nextTick();
    const byLabel = (label: string) => [...host.querySelectorAll("button")].filter(b => b.textContent?.includes(label));
    expect(byLabel("循图走上青嶂药道")).toHaveLength(0);
    const remedy = byLabel("用长春诀续养湿药")[0]!;
    expect(remedy.disabled).toBe(false);
    expect(byLabel("交付灵草 4，换取图角")[0]?.disabled).toBe(false);
    remedy.click();
    await nextTick();
    const departure = byLabel("循图走上青嶂药道");
    expect(departure).toHaveLength(1);
    departure[0]!.click();
    await nextTick();
    expect(view.value.adventure.road.stage).toBe("pass");
    expect(host.textContent).toContain("药车在裂石旁候着");
  } finally {
    app.unmount();
    host.remove();
  }
});
it("the actual panel offers a bounded preparation command and a single homecoming narrative", async () => {
  const p = journeyPlayer(journeyCheckpoint("male", true));
  p.fight("culmination");
  p.cultivate(600);
  p.act({ kind: "travel", destination: "home" });
  p.act({ kind: "epilogue" });
  const host = document.body.appendChild(document.createElement("div"));
  const intents: Intent[] = [];
  const app = createApp({
    render: () =>
      h(FoundationPanel, {
        game: p.state,
        busy: false,
        onAct: (a: Intent) => intents.push(a),
      }),
  });
  app.mount(host);
  await nextTick();
  try {
    host
      .querySelector<HTMLButtonElement>('[data-hotspot="encounter"]')!
      .click();
    await nextTick();
    expect(host.querySelectorAll('[aria-label="筑基篇尾声"]')).toHaveLength(1);
    expect(host.textContent?.split("你独自走完归流阵")).toHaveLength(2);
    expect(host.textContent).toContain("可在凝丹筹备中争取主药、炼丹并叩关");
    expect(intents).toEqual([]);
  } finally {
    app.unmount();
    host.remove();
  }
});

it("shows future combo effects and lethal risk before emitting a single move command", async () => {
  const p = journeyPlayer(journeyCheckpoint("male", true));
  p.act({ kind: "battle", battle: "culmination" });
  const state = structuredClone(p.state);
  state.foundationJourney.duel!.hp = 1;
  state.journey.support = null;
  state.journey.equipped = null;
  state.foundation = 0;
  state.growth.training.spring = 0;
  state.growth.training.guard = 0;
  state.foundationJourney.rescue = 0;
  state.foundationJourney.growth.steady = "none";
  state.foundationJourney.inheritance = "none";
  const before = structuredClone(state);
  const intents: Intent[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () =>
      h(FoundationPanel, {
        game: state,
        busy: false,
        onAct: (a: Intent) => intents.push(a),
      }),
  });
  app.mount(host);
  await nextTick();
  try {
    const guard = [...host.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("守势化劲"),
    )!;
    expect(guard.textContent).not.toContain("下合反击伤害 +10");
    const forecast = [...host.querySelectorAll("details")].find((detail) =>
      detail.querySelector("summary")?.textContent?.trim() === "本合推演",
    )!;
    expect(forecast.open).toBe(false);
    forecast.querySelector("summary")!.click();
    expect(forecast.open).toBe(true);
    expect(forecast.textContent).toContain("下合反击伤害 +10");
    expect(guard.textContent).toContain("此招承伤会耗尽气势");
    expect(host.textContent).toContain("同招连用");
    expect(intents).toEqual([]);
    guard.click();
    expect(intents).toEqual([
      { type: "foundationJourney", action: { kind: "move", move: "guard" } },
    ]);
    expect(state).toEqual(before);
  } finally {
    app.unmount();
    host.remove();
  }
});

it("缺草时可从郁青直达分拣，不自动接活或扣月", async () => {
  const game = migrateSave(commissionSave);
  game.herbs = 0;
  game.sense = 3;
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp({render:()=>h(RoadPanel,{game,busy:false,onAct:()=>{throw Error('不应派发命令')}})});
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="person"]')!.click();
    await nextTick();
    const jobs = [...host.querySelectorAll('button')].find(b=>b.textContent?.includes('去药铺看分拣'));
    expect(jobs).toBeTruthy();
    jobs!.click();
    await nextTick();
    expect(host.textContent).toContain('分拣潮药');
  } finally { app.unmount();host.remove(); }
});

it('郁青重看药包按手边的灵草报价',async()=>{
  const state=dispatch(migrateSave(commissionSave),{type:'learning',choice:'spring',equip:true,id:'revisit'});
  const game=shallowRef({...state,herbs:1,sense:3});
  const host=document.body.appendChild(document.createElement('div'));
  const app=createApp({render:()=>h(RoadPanel,{game:game.value,busy:false})});
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="person"]')!.click();
    await nextTick();
    expect(host.textContent).toContain('再添 1 株');
    game.value={...game.value,herbs:4};
    await nextTick();
    expect(host.textContent).toContain('再补两株');
    expect(host.textContent).not.toContain('再添 1 株');
  } finally { app.unmount();host.remove(); }
});
