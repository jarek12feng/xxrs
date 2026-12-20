// @vitest-environment happy-dom
import { readDialogue } from "./read-dialogue";
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import OpeningScene from "../src/scene2d/OpeningScene.vue";
import { createCultivator } from "../tools/cultivator-fixture";
import { dispatch, type Intent } from "../src/core";
import { dialogueLead, readingLead } from "../src/reading";

vi.mock("../src/scene2d/renderer", () => ({ mountStage: () => { throw new Error("use accessible scene"); } }));

it("问铃声后逐句呈现，跳过渐显仍能听完陆迟在渡口的见闻", async () => {
  const game = shallowRef(createCultivator("问路", "wood", 42));
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(OpeningScene, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => { game.value = dispatch(game.value, { ...intent, id: "ask-bell" }); },
  }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-object="luchi"]')!.click();
    await nextTick();
    [...host.querySelectorAll("button")].find(b => b.textContent?.includes("问起铃声"))!.click();
    await nextTick();
    expect(host.querySelector('.speech-content')?.textContent).not.toContain('还当是他回来了');
    const speech = await readDialogue(host);
    expect(speech).toContain("我爹说，等我听见三声铃");
    expect(speech).toContain("最后一声就贴着船篷响");
    expect(speech).toContain("还当是他回来了");
    expect(speech).not.toContain("我在山口等你");
  } finally { app.unmount(); host.remove(); }
});

it("同一人的多段明确对白全部显示，不混入另一人的话", () => {
  const text = "郁青说：“先备药。”青嶂说：“山口风大。”郁青补充：“记得带绳。”";
  expect(dialogueLead(text, "郁青")).toBe("先备药。\n记得带绳。");
  expect(dialogueLead(text, "青嶂")).toBe("山口风大。");
  expect(dialogueLead("郁青点头。温蘅说：“回去吧。”", "郁青")).toBe("");
});

it("引号内的追问保留原标点，提到的人不会替别人开口", () => {
  const text = "郁青收笔，青嶂问：「你看清了？！再看。」郁青低声答：『看清了。』";
  expect(dialogueLead(text, "青嶂")).toBe("你看清了？！再看。");
  expect(dialogueLead(text, "郁青")).toBe("看清了。");
  expect(readingLead(text, 3, 1).lead).toBe("郁青收笔，青嶂问：「你看清了？！再看。」");
  expect(dialogueLead("她按住陆迟的剑鞘：“慢着。”", "陆迟")).toBe("");
  expect(dialogueLead("青嶂关的石碑上刻着「止步」", "青嶂")).toBe("");
});

it("郁青回访同时保留旅亭回音和护车后的补充对白", () => {
  const s = createCultivator("回访", "wood", 42);
  s.adventure.step = "done";
  Object.assign(s.adventure.road, { stage: "lookout", thanked: true, map: true, surveyed: true });
  s.shortLoops.completed.cart = 1;
  const n = dispatch(s, { type: "road", action: "market", id: "road-return-audit" });
  const speech = dialogueLead(n.adventure.road.result, "郁青");
  expect(speech).toContain("现在那条归路上，也有你的名字了");
  expect(speech).toContain("那趟车多亏有人搭手");
});

it("获救药工在现场说出成株去留的对白", async () => {
  const game = createCultivator("药圃", "wood", 42);
  game.adventure.step = "home";
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(OpeningScene, { game, busy: false }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-object="worker"]')!.click();
    await nextTick();
    expect(host.querySelector(".speech-content")?.textContent).toContain("渡口还有人等着这药救急呢，今夜就得用。可要是全采了，明年上哪儿找去呀？");
  } finally { app.unmount(); host.remove(); }
});
