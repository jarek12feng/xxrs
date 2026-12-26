import {clickPractice} from './helpers/practice-scene';
import {teachingSolution} from '../src/golden-story/teaching';
import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, it, expect } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { dispatch, type Intent } from "../src/core";
import { gameAudioScene } from "../src/audio-scene";
import { provideSceneScore } from "../src/presentation/scene-score";
import SeaPanel from "../src/outer-sea/OuterSeaPanel.vue";
import GoldenPanel from "../src/golden-core/GoldenCorePanel.vue";
import ConclavePanel from "../src/conclave/ConclavePanel.vue";
let app: App;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
async function click(label: string) {
  const b = Array.from(document.querySelectorAll("button")).find((b) =>
    b.textContent?.includes(label),
  );
  expect(b, label).toBeTruthy();
  expect(b!.disabled, label).toBe(false);
  b!.click();
  await nextTick();
  await nextTick();
}
function fixture() {
  const s = createGame("现场校验", "wood", 42, "insightful");
  s.realm = 2;
  s.limit = 6000;
  s.foundationJourney.cultivation = 800;
  s.goldenCore.farShore = true;
  s.outerSea.location = "ferry";
  s.outerSea.met = true;
  s.stones = 100;
  s.herbs = 20;
  return s;
}
it.each([["gu", "修堤者", "顾沧遥", "测读堤后回流"], ["ye", "观潮阵修", "叶问苓", "刻下今日满潮线"]] as const)(
  "初到古渡可先登堤，与%s当面通名后再测潮",
  async (person, role, name, measure) => {
    const game = shallowRef(fixture());
    game.value.outerSea.met = false;
    const before = JSON.stringify(game.value);
    let commands = 0;
    app = createApp({ render: () => h(SeaPanel, {
      game: game.value, busy: false,
      onAct: (intent: Intent) => {
        game.value = dispatch(game.value, { ...intent, id: `dike-intro-${++commands}` });
      },
    }) });
    app.mount(document.body.appendChild(document.createElement("div")));
    await click("潮堤与公开问法");
    const actor = document.querySelector<HTMLButtonElement>(`button.scene-actor[data-hotspot="${person}"]`)!;
    expect(actor.textContent).toContain(role);
    actor.click();
    await nextTick();
    expect(document.body.textContent).not.toContain(name);
    expect(document.querySelector("[aria-label=现场操作]")?.textContent).not.toContain(measure);
    expect(JSON.stringify(game.value)).toBe(before);
    await click("与两人互通姓名");
    expect(game.value.outerSea.met).toBe(true);
    expect(game.value.goldenStory.observations).toEqual([]);
    expect(game.value.month).toBe(JSON.parse(before).month);
    expect(actor.textContent).toContain(name);
    await click(measure);
    expect(game.value.goldenStory.observations).toEqual([person === "gu" ? "flow" : "gauge"]);
    expect(commands).toBe(2);
  },
);
it("古渡热点正常命令完成观潮、保存重挂载并返回单一主场景", async () => {
  const game = shallowRef(fixture());
  game.value.goldenStory.last = "先前在行前居收到的引荐";
  let id = 0;
  const mount = () => {
    app = createApp({
      render: () =>
        h(SeaPanel, {
          game: game.value,
          busy: false,
          onAct: (a: Intent) => {
            game.value = dispatch(game.value, { ...a, id: `gs-ui-${++id}` });
          },
        }),
    });
    app.mount(document.body.appendChild(document.createElement("div")));
  };
  mount();
  await click("潮堤与公开问法");
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
  for (const [id, words] of [["gu", "系船的桩"], ["ye", "潮尺"]]) {
    document.querySelector<HTMLButtonElement>(`button.scene-actor[data-hotspot="${id}"]`)!.click();
    await nextTick();
    expect(document.querySelector('.spoken-dialogue')?.textContent).toContain(words);
    expect(document.querySelector("[aria-label=现场操作]")?.textContent).not.toContain("我来校图");
  }
  await click("潮尺");
  expect(document.querySelector("[aria-label=现场操作]")?.textContent).not.toContain("先前在行前居收到的引荐");
  await click("刻下今日满潮线");
  expect(document.querySelector("[aria-label=现场操作]")?.textContent).toContain("今日满潮线");
  await click("堤缘阵石");
  await click("测读堤后回流");
  await click("图台");
  expect(document.querySelector("[aria-label=现场操作]")?.textContent).toContain("我来校图 · 复测耗灵石 4 中品");
  expect(document.querySelector("[aria-label=现场操作]")?.textContent).toContain("你来选一项");
  expect(document.querySelector("[aria-label=现场操作]")?.textContent).not.toContain("灵石 0");
  await click("我来护堤");
  await click("按分工复测");
  expect(game.value.goldenStory.tideComplete).toBe(true);
  expect(document.querySelector("[aria-label=现场操作]")).toBeNull();
  expect(game.value.herbs).toBe(18);
  expect(document.body.textContent).toContain("回古渡商议潮图");
  expect(document.body.textContent).toContain("商议是否公开潮图");
  const saved = JSON.stringify(game.value);
  app.unmount();
  document.body.innerHTML = "";
  game.value = JSON.parse(saved);
  mount();
  await click("潮堤与公开问法");
  await click("当值传讲人");
  await click("画出灵流缺口");
  expect(game.value.goldenStory.teachings).not.toContain("ground");
  for(const move of teachingSolution('ground')) await clickPractice('ground',move);
  expect(game.value.goldenStory.teachings).toContain("ground");
  await click("回古渡");
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
  expect(document.querySelector(".outer-sea")).toBeTruthy();
});
it.each([
  ["none", "sect", "向青岳宗求教", "青岳宗缺页目录"],
  ["jian", "independent", "托药路引荐人", "药路引荐短札"],
] as const)("凝丹问路保留%s宗籍与%s凭据", async (branch, choice, label, title) => {
  const game = shallowRef(fixture());
  game.value.outerSea.location = "home";
  game.value.goldenCore.farShore = false;
  game.value.journey.branch = branch;
  app = createApp({
    render: () =>
      h(GoldenPanel, {
        game: game.value,
        busy: false,
        onAct: (a: Intent) => {
          game.value = dispatch(game.value, { ...a, id: "direction-ui" });
        },
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await click("问路与旧友来信");
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
  await click("远行引荐");
  await click(label);
  expect(game.value.goldenStory.direction).toBe(choice);
  expect(game.value.journey.branch).toBe(branch);
  expect(document.querySelector(".direction-paper")?.textContent).toContain(title);
  await click("回凝丹旧居");
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
});
it("会谷非冠军可问法，选择拓本保留原领域资源", async () => {
  const game = shallowRef(fixture());
  game.value.outerSea.notice = 0;
  game.value.month = 600;
  game.value.conclave.location = "court";
  game.value.conclave.introduced = true;
  game.value.conclave.depth = 2;
  let id = 0;
  const before = structuredClone(game.value.conclave);
  let score!: ReturnType<typeof provideSceneScore>;
  const music = () => gameAudioScene(game.value, "", "", "conclave", false, score.value?.music).music;
  app = createApp({
    setup() { score = provideSceneScore(); },
    render: () =>
      h(ConclavePanel, {
        game: game.value,
        busy: false,
        onAct: (a: Intent) => {
          game.value = dispatch(game.value, { ...a, id: `court-ui-${++id}` });
        },
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  expect(music()).toBe("grand-assembly");
  await click("问法席与拓本交接");
  expect(music()).toBe("journey");
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
  await click("归潮拓本");
  await click("交照霜原卷拓页");
  await click("沈观微");
  await click("演示旧法滞涩");
  for(const move of teachingSolution('method')) await clickPractice('method',move);
  expect(game.value.goldenStory.teachings).toContain("method");
  expect(game.value.conclave).toEqual(before);
  await click("回会谷");
  expect(music()).toBe("grand-assembly");
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
});
