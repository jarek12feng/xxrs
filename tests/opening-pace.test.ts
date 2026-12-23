// @vitest-environment happy-dom
import { createApp, effectScope, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { dispatch, nextGoal, validState, type State, type Intent } from "../src/core";
import { openingRun } from "../tools/opening-pace";
import RoadPanel from "../src/RoadPanel.vue";
import { openingGuide } from "../src/opening-guide";
import { useStoryTravel } from "../src/wayfaring/useStoryTravel";

const run = openingRun("spring", true);
it("长春研修后只余一草时，先看连招缺口，可分拣也可直接研修", async () => {
  const ready = run.steps.find(row => row.input.type === "supplies")!.game;
  const ui = mount({ ...ready, herbs: 3 });
  try {
    await ui.click('[data-hotspot="objects"]');
    const training = ui.host.querySelector(".first-training")!;
    expect(training.textContent).toContain("回气与缚形只能择一");
    expect(training.textContent).toContain("分拣潮药");
    await ui.click(".first-training .train");
    expect(ui.actions).toEqual([{type:"trainTechnique",technique:"spring"}]);
  } finally { ui.close(); }
});
it("护车已报价且行期无约时直接出发，地图与临近旧约保留确认", () => {
  const scope = effectScope();
  const intent = {type:"expedition", action:"enter"} as const;
  const s = run.steps[run.steps.findIndex(row=>row.game===run.escort)-1]!.game;
  const sent:Intent[] = [];
  const travel = (game: State) => scope.run(()=>useStoryTravel(()=>game,()=>false,i=>sent.push(i)))!;
  try {
    const atlas = travel(s);
    atlas.open(intent);
    expect(atlas.route.value?.months).toBe(1);
    travel({...s,month:11,memories:{...s.memories,letter:false}}).act(intent);
    expect(sent).toEqual([]);
    travel(s).act(intent);
    expect(sent).toEqual([intent]);
  } finally { scope.stop(); }
});
it("洞府提示随回访、领活与合图而变，约期中断时收起", () => {
  expect(openingGuide(run.practice)?.label).toContain("药工");
  expect(openingGuide(run.commission)?.label).toContain("分拣");
  expect(nextGoal(run.commission)).toContain("还缺 2 株");
  expect(nextGoal(run.paid)).not.toContain("还缺 2 株");
  expect(openingGuide(run.paid)?.label).toContain("郁青");
  expect(openingGuide(run.joined)?.label).toContain("青嶂关");
  const pause = run.steps.find(row => row.game.pending)!;
  expect(openingGuide(pause.game)).toBeNull();
  expect(openingGuide(run.steps[run.steps.indexOf(pause)+1]!.game)?.label).toContain("续办");
  expect(openingGuide(run.escort)).toBeNull();
  expect(openingGuide(run.finish)?.label).toContain("谢礼");
});

it.each(["spring", "blade", "breath"] as const)("新档 %s 可直接护送或研修后再战，第三月照常赴约", main => {
  for (const train of [false, true]) {
    const r = openingRun(main, train);
    expect(r.practice.journey.main).toBe(main);
    expect(r.steps.filter(row => row.game.pending?.kind === "meeting")).toHaveLength(1);
    expect(r.escort.growth.training[main]).toBe(Number(train));
    expect(r.escort.month).toBe(train ? 6 : 4);
    const entered = r.steps.findIndex(row => row.game === r.escort);
    expect(r.steps.length - entered - 1).toBe(train && main === "blade" ? 2 : 3);
    expect(r.packed.herbs).toBe((train ? 2 : 0) + (main === "spring" ? 2 : 0));
    expect(r.finish.expedition.cleared).toBe(1);
    expect(validState(r.finish)).toBe(true);
  }
});

function mount(start: State) {
  const game = shallowRef(start);
  const host = document.body.appendChild(document.createElement("div"));
  const actions: Intent[] = [];
  const app = createApp({ render: () => h(RoadPanel, { game: game.value, busy: false,
    onAct: (intent: Intent) => { actions.push(intent); },
  }) });
  app.mount(host);
  async function click(selector: string) {
    const button = host.querySelector<HTMLButtonElement>(selector);
    expect(button, selector).toBeTruthy();
    button!.click();
    await nextTick();
  }
  return { game, host, actions, click, close: () => { app.unmount(); host.remove(); } };
}
it("分拣入口把缺的药放在首位，拿到工钱可回图摊，不代交", async () => {
  const ui = mount(run.commission);
  try {
    await ui.click('[data-hotspot="person"]');
    const sort = [...ui.host.querySelectorAll("button")].find(b => b.textContent?.includes("去药铺看分拣"));
    sort!.click();
    await nextTick();
    expect(ui.host.querySelector(".loop-job h4")?.textContent).toContain("分拣潮药");
    expect(ui.host.querySelector(".job-return")).toBeNull();
    ui.game.value = run.paid;
    await nextTick();
    await ui.click(".job-return");
    expect(ui.host.textContent).toContain("用长春诀续养湿药");
    expect(ui.actions).toEqual([]);
  } finally { ui.close(); }
});
it("行前可直接出发，也能去校药单，查看留草和实付，再由玩家选择研修", async () => {
  const ui = mount(run.joined);
  try {
    await ui.click('[data-hotspot="objects"]');
    expect(ui.host.querySelector(".market-departure")?.textContent).toContain("青嶂");
    await ui.click(".first-training .find-work");
    expect(ui.host.querySelector(".loop-job h4")?.textContent).toContain("代校药单");
    const ready = run.steps.find(row => row.input.type === "supplies")!;
    ui.game.value = run.steps[run.steps.indexOf(ready)-1]!.game;
    await nextTick();
    await ui.click(".job-return");
    expect(ui.host.querySelector(".first-training")?.textContent).toContain("回气");
    expect(ui.actions).toEqual([]);
    await ui.click(".first-training .buy-herbs");
    expect(ui.actions).toEqual([{type:"supplies"}]);
    ui.game.value = ready.game;
    await nextTick();
    await ui.click(".first-training .train");
    expect(ui.actions.at(-1)).toEqual({type:"trainTechnique",technique:"spring"});
    ui.game.value = dispatch(ready.game, {type:"trainTechnique",technique:"spring",id:"train"});
    await nextTick();
    expect(ui.host.querySelector(".first-training")).toBeNull();
    expect(ui.host.querySelector(".market-departure")?.textContent).toContain("熟练");
  } finally { ui.close(); }
});

it("图摊缺草可就地购药，交付前比较护车余草，不代交或替玩家动身", async () => {
  const ui = mount(run.commission);
  try {
    await ui.click('[data-hotspot="person"]');
    await ui.click(".medicine-sources button:last-child");
    expect(ui.actions).toEqual([{type:"supplies"}]);
    ui.game.value = dispatch(run.commission,{type:"supplies",id:"buy-now"});
    await nextTick();
    expect(ui.game.value.month).toBe(run.commission.month);
    expect(ui.game.value.stones).toBe(run.commission.stones - 8);
    expect(ui.host.textContent).toContain("够守势回气再接青木缚形");
    expect(ui.host.textContent).toContain("余草 0");
    expect(ui.game.value.adventure.road.map).toBe(false);
  } finally { ui.close(); }
});

it("刚够续养湿药时，提示交药后不能缚形，并可先分拣留草护车", async () => {
  const ui = mount({...run.commission, herbs:2});
  try {
    await ui.click('[data-hotspot="person"]');
    expect(ui.host.querySelector(".chart-choices")?.textContent).toContain("也不能用青木缚形");
    expect(ui.host.querySelector(".medicine-sources")?.textContent).toContain("留草护车");
    await ui.click(".medicine-sources button");
    expect(ui.host.querySelector(".loop-job h4")?.textContent).toContain("分拣潮药");
    expect(ui.actions).toEqual([]);
    expect(ui.game.value.herbs).toBe(2);
  } finally { ui.close(); }
});
