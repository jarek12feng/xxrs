import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import CompanionshipPanel from "../src/companionship/CompanionshipPanel.vue";
import { migrateSave, type Intent } from "../src/core";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { localStoryCheckpoint } from "../docs/narrative-implementation/foundation/local-story-checkpoint";

it("药庄退水后能沿渠口看老根，不再指回已合上的木闸", async () => {
  const game = migrateSave(JSON.parse(readFileSync("docs/sword-pursuit-20261120/marsh-before.json", "utf8")));
  const commands: Intent[] = [];
  const host = document.createElement("div");
  const app = createApp(FoundationPanel, { game, busy: false, onAct: (intent: Intent) => commands.push(intent) });
  app.mount(host);
  try {
    const gate = () => host.querySelector<HTMLButtonElement>('.painting [data-hotspot="estate-channel"]')!;
    const entrance = gate();
    expect(entrance.getAttribute("aria-label")).toBe("循渠去看老根");
    entrance.click();
    await nextTick();
    expect(gate().getAttribute("aria-label")).toBe("老根下的细渠");
    expect(parseFloat(gate().style.left)).toBeGreaterThan(70);
    expect(parseFloat(gate().style.top)).toBeGreaterThan(70);
    expect(host.querySelector(".traveller-pack")).toBeNull();
    expect(commands).toEqual([]);
  } finally { app.unmount(); host.remove(); }
});

it("keeps the trial in the transmission chamber and the guard and witnesses on the quay", async () => {
  const game = localStoryCheckpoint("ferry");
  const before = structuredClone(game);
  const commands: Intent[] = [];
  const host = document.createElement("div");
  const app = createApp(FoundationPanel, { game, busy: false, onAct: (intent: Intent) => commands.push(intent) });
  const hotspot = (id: string) => host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`);
  const press = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
    expect(button).toBeTruthy();
    button!.click();
    await nextTick();
  };
  app.mount(host);
  try {
    expect(hotspot("encounter")?.textContent).toContain("试法阵");
    expect(hotspot("road")).toBeNull();
    expect(hotspot("well-marks")).not.toBeNull();
    hotspot("encounter")!.click();
    await nextTick();
    expect(host.textContent).toContain("试运新法");
    expect(host.textContent).not.toContain("挑战离渡执卫");
    await press("回无名渡码头");
    expect(hotspot("encounter")?.textContent).toContain("离渡石阶");
    expect(hotspot("road")).not.toBeNull();
    expect(hotspot("ferry-kin")).not.toBeNull();
    expect(hotspot("well-marks")).toBeNull();
    await press("入沉井传承室");
    expect(hotspot("encounter")?.textContent).toContain("试法阵");
    expect(commands).toEqual([]);
    expect(game).toEqual(before);
  } finally {
    app.unmount();
  }
});

it("world objects reveal only their actions, observing is free, and moving to another place closes the inspector", async () => {
  const initial = journeyCheckpoint("male", true);
  initial.foundationJourney.location = "snow";
  initial.foundationJourney.growth.routes.snow = {
    prepared: false,
    choice: "",
    processed: false,
    revisited: false,
  };
  initial.foundationJourney.won = initial.foundationJourney.won.filter(
    (id) => id !== "deer",
  );
  const state = shallowRef(initial),
    before = structuredClone(initial),
    commands: Intent[] = [];
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(FoundationPanel, {
        game: state.value,
        busy: false,
        onAct: (i: Intent) => commands.push(i),
      }),
  });
  app.mount(host);
  const select = async (id: string) => {
    host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
    await nextTick();
  };
  try {
    expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
    expect(host.textContent).not.toContain("行功御寒 ·");
    await select("prepare");
    expect(host.textContent).toContain("行功御寒");
    expect(host.textContent).toContain("六月");
    expect(host.querySelector('[aria-label="筑基行旅地点"]')).toBeNull();
    await select("road");
    expect(host.querySelector('[aria-label="筑基行旅地点"]')).not.toBeNull();
    expect(host.textContent).not.toContain("行功御寒 ·");
    expect(commands).toEqual([]);
    expect(state.value).toEqual(before);
    state.value = {
      ...initial,
      foundationJourney: { ...initial.foundationJourney, location: "home" },
    };
    await nextTick();
    expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
  } finally {
    app.unmount();
  }
});

it("companion route keeps material costs and supports preparation without issuing a story command", async () => {
  const state = createGame("归路", "wood", 42);
  state.realm = 1;
  state.companionship.stage = "prepare";
  state.herbs = 8;
  const before = structuredClone(state),
    commands: Intent[] = [];
  let equipment = 0;
  const host = document.createElement("div");
  const app = createApp(CompanionshipPanel, {
    game: state,
    busy: false,
    onAct: (i: Intent) => commands.push(i),
    onEquipment: () => equipment++,
  });
  app.mount(host);
  try {
    expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
    host.querySelector<HTMLButtonElement>('[data-hotspot="route"]')!.click();
    await nextTick();
    expect(host.textContent).toContain("消耗灵草 4");
    expect(host.querySelector('[data-hotspot="equipment"]')).toBeNull();
    expect(host.querySelector('[data-hotspot="route"] .hotspot-mark')).toBeNull();
    expect(commands).toEqual([]);
    expect(state).toEqual(before);
    [...host.querySelectorAll("button")]
      .find((b) => b.textContent?.includes("查看功法装配"))!
      .click();
    expect(equipment).toBe(1);
    expect(commands).toEqual([]);
    expect(state).toEqual(before);
  } finally {
    app.unmount();
  }
});

it('offers a free explicit road exit before the foundation route is surveyed', async () => {
  const state=createGame('初筑基','wood',42);state.realm=1;state.social.gender='male';
  const before=structuredClone(state),commands:Intent[]=[];let exits=0;
  const host=document.createElement('div');
  const app=createApp(FoundationPanel,{game:state,busy:false,onAct:(i:Intent)=>commands.push(i),onRoad:()=>exits++});
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="encounter"]')!.click();await nextTick();
    expect(host.textContent).toContain('旅亭核一核路簿');
    const exit=Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='接着走青嶂旧路')!;
    exit.click();expect(exits).toBe(1);expect(commands).toEqual([]);expect(state).toEqual(before);
  } finally {app.unmount();}
});

it('destination shortcuts quote the same preferred flight as the travel map', async () => {
  const s=journeyCheckpoint('male',false);
  s.foundationJourney.location='home';
  s.wayfaring.swordFlight='learned';
  const host=document.createElement('div');
  const app=createApp(FoundationPanel,{game:s,busy:false});app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="road"]')!.click();await nextTick();
    const destination=[...host.querySelectorAll<HTMLButtonElement>('.destination-list button')].find(b=>b.textContent?.includes('无名渡'));
    expect(destination?.textContent).toContain('御剑前往 · 1 月');
    destination!.click();await nextTick();
    expect(host.textContent).toContain('2400');
    expect(host.textContent).toContain('3600');
    expect(host.textContent).toContain('1 月');
  } finally {app.unmount();}
});
