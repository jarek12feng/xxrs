// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { migrateSave } from "../src/core";
import OuterSeaPanel from "../src/outer-sea/OuterSeaPanel.vue";
import ConclavePanel from "../src/conclave/ConclavePanel.vue";
import { ferryPeople, ferryRegister, ferryReturn } from "../src/outer-sea/dialogue";
import { teachingGreeting, teachingHandover, teachingSpeaker } from "../src/golden-story/teaching";
import { lives } from "../src/timeline/cultivators";

const saved = migrateSave(
  JSON.parse(
    readFileSync(
      "docs/lizhao-continuation-20261113/normal-save-month2921.json",
      "utf8",
    ),
  ),
);

it("路过古渡可直接看见潮隙和大会状态，查看会谷来信沿用原入口", async () => {
  const game = shallowRef({ ...saved, month: 2988 });
  const host = document.createElement("div");
  let opened = false;
  const app = createApp({
    render: () =>
      h(OuterSeaPanel, {
        game: game.value,
        busy: false,
        onMeeting: () => {
          opened = true;
        },
      }),
  });
  app.mount(host);
  const marker = (id: string) =>
    host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
  const status = (id: string) =>
    marker(id).querySelector(".hotspot-status")?.textContent ?? "";
  async function month(value: number) {
    game.value = { ...game.value, month: value };
    await nextTick();
  }
  try {
    expect(status("tide-survey")).toContain("第3000月退潮");
    expect(status("letter")).toContain("第3098月开场");
    const notes = Array.from(host.querySelectorAll("button")).find(b => b.textContent?.includes("此地见闻"))!;
    notes.click();
    await nextTick();
    const current = () => host.querySelector(".narrative-notes")!.textContent;
    expect(current()).toContain("第3届诸宗大比");
    expect(current()).toContain("第3098月开场");
    await month(3098);
    expect(current()).toContain("本届报名中");
    await month(3119);
    expect(current()).toContain("本届报名已截止");
    await month(3122);
    expect(current()).toContain("第4届诸宗大比");
    expect(current()).toContain("第3698月开场");
    notes.click();
    await month(2988);
    expect(marker("letter").getAttribute("aria-label")).toBe("会谷来信");
    marker("letter").click();
    expect(opened).toBe(true);
    await month(3000);
    expect(status("tide-survey")).toContain("退潮中");
    await month(3008);
    expect(status("tide-survey")).toContain("只余浅探时间");
    await month(3009);
    expect(status("tide-survey")).toContain("来不及返渡");
    game.value = {
      ...game.value,
      tideSurvey: { edition: 25, finished: 3009, outcome: "careful" },
    };
    await nextTick();
    expect(status("tide-survey")).toContain("本期已探");
    game.value = { ...game.value, tideSurvey: { ...game.value.tideSurvey, outcome: "interrupted" } };
    await nextTick();
    expect(status("tide-survey")).toBe("本期探潮已中止");
    await month(3012);
    expect(status("tide-survey")).toContain("第3120月再退");
    await month(3098);
    expect(status("letter")).toContain("报名中");
    await month(3119);
    expect(status("letter")).toContain("报名已截止");
    await month(3122);
    expect(status("letter")).toContain("第3698月开场");
    game.value = {
      ...game.value,
      outerSea: {
        ...game.value.outerSea,
        cleared: 1,
        notice: null,
        reminded: false,
      },
    };
    await nextTick();
    expect(host.querySelector('[data-hotspot="tide-survey"]')).toBeNull();
    expect(
      host.querySelector('[data-hotspot="letter"] .hotspot-status'),
    ).toBeNull();
  } finally {
    app.unmount();
  }
});

it("元婴重返古渡，见闻与两位旧识均按如今的境界显示", async () => {
  const game = structuredClone(saved);
  game.realm = 3;
  game.nascentSoul.ability = "done";
  game.nascentJourney.growth.cultivation = 117;
  const host = document.createElement("div");
  const app = createApp({render: () => h(OuterSeaPanel, { game, busy: false })});
  app.mount(host);
  try {
    const notes = Array.from(host.querySelectorAll("button")).find(b => b.textContent?.includes("此地见闻"))!;
    notes.click();
    await nextTick();
    const current = host.querySelector(".narrative-notes")!.textContent;
    expect(current).toContain("婴元 117 / 599");
    expect(current).toContain("你已凝婴，不再登台");
    expect(current).not.toContain("最晚第");
    notes.click();
    await nextTick();
    for (const [id, name] of [["friends", "顾沧遥"], ["ye", "叶问苓"]]) {
      host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
      await nextTick();
      const dock = host.querySelector(".conversation-dock");
      expect(dock?.textContent).toContain(name);
      expect(dock?.textContent).not.toContain("旧器谱");
      host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();
      await nextTick();
    }
  } finally {
    app.unmount();
  }
});

it("古渡旧识的口吻随凝婴、交席、分图之约而变，寿尽者不再登场", () => {
  const game = structuredClone(saved);
  game.month = 200 * 12;
  game.outerSea.pact = "private";
  expect(ferryReturn(game, "gu").speech.join("")).toContain("老朋友");
  expect(ferryReturn(game, "ye").speech.join("")).toContain("支路");
  game.month = 350 * 12;
  game.outerSea.pact = "share";
  expect(ferryReturn(game, "gu").speech.join("")).toContain("都凝了婴");
  expect(ferryReturn(game, "ye").speech.join("")).toContain("阵盘交给弟子");
  expect(ferryPeople(lives.ye.end)).toEqual(["gu"]);
  expect(ferryPeople(lives.gu.end)).toEqual([]);
});

it.each([["gu","顾沧遥","friends"],["ye","叶问苓","ye"]] as const)("%s 寿限前后，交谈、入口、旧档直达与同行记录一致", async (who, name, id) => {
  const state = structuredClone(saved);
  state.realm = 3;
  state.nascentSoul.ability = "done";
  state.month = lives[who].end - 1;
  const game = shallowRef(state);
  const host = document.createElement("div");
  const mount = () => createApp({render:()=>h(OuterSeaPanel, { game:game.value, entryPerson:who, busy:false })});
  const living = mount();
  living.mount(host);
  try {
    expect(host.querySelector(`[data-hotspot="${id}"]`)).toBeTruthy();
    expect(host.querySelector(".conversation-dock")?.textContent).toContain(name);
    expect(ferryRegister(state.month)).not.toContain(name + "已寿尽");
    game.value = { ...state, month:state.month + 1 };
    await nextTick();
    expect(host.querySelector(`[data-hotspot="${id}"]`)).toBeNull();
    expect(host.querySelector(".npc-speech")).toBeNull();
    for (const month of [state.month+1,state.month+2]) {
      expect(ferryRegister(month)).toContain(name + "已寿尽");
      expect(ferryReturn({...state,month},who)).toEqual({scene:"",speech:[]});
    }
  } finally { living.unmount(); }
  const revisit = mount();
  revisit.mount(host);
  try {
    expect(host.querySelector(".conversation-dock")).toBeNull();
  } finally { revisit.unmount(); }
});

it.each(["seat","public"] as const)("%s 问法席交班前后，传讲人按卷宗续问", source => {
  const game = structuredClone(saved);
  game.conclave.introduced = true;
  game.conclave.location = source === "seat" ? "court" : "away";
  for (const month of [teachingHandover-1,teachingHandover,teachingHandover+1]) {
    game.month = month;
    const teacher = source === "seat" && month < teachingHandover;
    expect(teachingSpeaker(game,source).name).toBe(teacher ? "沈观微" : "当值传讲人");
    game.goldenStory.teachingSources = [];
    expect(teachingGreeting(game,source).join("")).toContain(teacher ? "避风" : "沈前辈");
    game.goldenStory.teachingSources = [source];
    expect(teachingGreeting(game,source).join("")).toContain(teacher ? "你又来了" : "簿里还夹着");
  }
});

it("古渡会谷来信现场列出正式大比窗口与最晚报名月", () => {
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(ConclavePanel, {
        game: { ...saved, month: 3098 },
        busy: false,
        entryObject: "letter",
      }),
  });
  app.mount(host);
  try {
    const board = host.querySelector('[aria-label="古渡大比会讯"]');
    expect(board?.textContent ?? "").toContain("第3098月开场");
    expect(board?.textContent ?? "").toContain("第3118月报名");
    expect(board?.textContent ?? "").toContain("第3122月散会");
  } finally {
    app.unmount();
  }
});
