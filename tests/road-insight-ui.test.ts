// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import { afterEach, expect, it } from "vitest";
import { dispatch, type Intent } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { openingRun } from "../tools/opening-pace";
import BreathRetreat from "../src/qi-cultivation/BreathRetreat.vue";
import CultivationPanel from "../src/qi-cultivation/CultivationPanel.vue";
import CultivationScene from "../src/qi-cultivation/CultivationScene.vue";
import { canReviewMain } from "../src/qi-cultivation/first-breath";

let app: App;
afterEach(() => {
  app?.unmount();
  document.body.replaceChildren();
});
function visit() {
  const { finish } = openingRun("blade", false);
  const chosen = dispatch(finish, { type: "learning", choice: "sword", id: "thank" });
  const worn = dispatch(chosen, { type: "equipRelic", relic: "sword", id: "wear" });
  return dispatch(worn, { type: "expedition", action: "severCurrent", id: "sever" });
}

it("顺息长修默认收起自选时长，展开不消耗年月，仍以实际修为和约期闭关", async () => {
  const game = visit();
  let sent: Intent | undefined;
  let skills = false;
  app = createApp({ render: () => h(BreathRetreat, {
    game, active: true, busy: false, onAct: (intent: Intent) => { sent = intent; },
  }, {
    default: () => h(CultivationPanel, { game, busy: false, openSkills: () => { skills = true; } }),
    planner: () => h("input"),
  }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  expect(document.body.textContent).toContain("青嶂");
  expect(document.body.textContent).not.toContain("闭关半年");
  const planner = document.querySelector("input")!.parentElement!;
  expect(planner.style.display).toBe("none");
  document.querySelector<HTMLButtonElement>(".custom-duration")!.click();
  await nextTick();
  expect(planner.style.display).not.toBe("none");
  document.querySelector<HTMLButtonElement>(".conditions button")!.click();
  expect(skills).toBe(true);
  expect(sent).toBeUndefined();
  document.querySelector<HTMLButtonElement>(".breath-retreat")!.click();
  expect(sent).toMatchObject({ type: "advance", activity: "cultivate" });
  const result = dispatch(game, { ...sent!, id: "rest" });
  expect(result.month).toBeGreaterThan(game.month);
  expect(document.body.textContent).toContain(`${game.qi} → ${result.qi}`);
});

it("小周天瓶颈收起吐纳安排，研读按实扣月，研修仍需自行决定", async () => {
  const ready = visit();
  ready.qi = 119;
  ready.study = 1;
  ready.injury = 0;
  const game = shallowRef(ready);
  const busy = shallowRef(true);
  const sent: Intent[] = [];
  app = createApp({ render: () => h(BreathRetreat, {
    game: game.value, active: true, busy: busy.value, onAct: (intent: Intent) => sent.push(intent),
  }, {
    default: () => h(CultivationPanel, { game: game.value, busy: busy.value }),
    planner: () => h("input"),
  }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  expect(document.querySelector("input, .custom-duration, .breath-retreat")).toBeNull();
  expect(document.body.textContent).toContain("闭关半年");
  const read = document.querySelector<HTMLButtonElement>(".study")!;
  expect(read.disabled).toBe(true);
  busy.value = false;
  await nextTick();
  read.click();
  expect(sent).toEqual([{ type: "advance", activity: "study", months: 1 }]);
  const next = dispatch(ready, { ...sent[0]!, id: "read" });
  expect(read.textContent).toContain(`心得 1 → ${next.study}`);
  expect(next.month).toBe(ready.month + 1);
  expect(next.qi).toBe(119);
  expect(next.growth.training.blade).toBe(0);
  expect(next.stones).toBe(ready.stones);
  expect(next.herbs).toBe(ready.herbs);
  expect(canReviewMain(next)).toBe(true);
  game.value = next;
  await nextTick();
  expect(document.querySelector(".study")).toBeNull();
  game.value = { ...next, qi: 120, qiJourney: { ...next.qiJourney, cultivation: { ...next.qiJourney.cultivation, middle: true } } };
  await nextTick();
  expect(document.querySelector("input")).not.toBeNull();
});

it("行气招式保留原位，青嶂新法占第四格，贯通前不叠加回执", async () => {
  const ready = visit();
  ready.qi = 119;
  ready.growth.training.blade = 1;
  ready.study = 2;
  ready.injury = 0;
  const game = shallowRef(ready);
  let serial = 0;
  function send(intent: Intent) {
    const before = game.value;
    game.value = dispatch(before, { ...intent, id: "cycle-" + serial++ });
    const receipt = actionReceipt(before, game.value, intent);
    expect(!!receipt?.sceneLocal).toBe(!!game.value.qiJourney.cultivation.work);
  }
  send({ type: "qiJourney", action: "cultivation:begin" });
  app = createApp({ render: () => h(CultivationScene, { game: game.value, busy: false, onAct: send }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  const actions = () => [...document.querySelectorAll<HTMLButtonElement>(".actions button")];
  const original = actions();
  expect(original).toHaveLength(3);
  original[0]!.click();
  await nextTick();
  original.forEach((button, i) => expect(actions()[i]).toBe(button));
  expect(actions()[3]!.textContent).toContain("截流行气");
  expect(document.querySelectorAll("svg .lit")).toHaveLength(2);
  actions()[3]!.click();
  await nextTick();
  expect(actions()).toHaveLength(3);
  expect(document.querySelectorAll("svg .lit")).toHaveLength(4);
  original[0]!.click();
  expect(game.value.qiJourney.cultivation.middle).toBe(true);
});
