// @vitest-environment happy-dom
import { beforeAll, afterEach, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import type { State } from "../src/core";
import { foundationMapCheckpoint } from "../tools/foundation-sites-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { quietVisit } from "../src/foundation-journey/quiet-visit";
import QuietVisit from "../src/foundation-journey/QuietVisit.vue";
import { journeyPresentation } from "../src/foundation-journey/view";
import { homecoming } from "../src/foundation-journey/aftermath";
let home: State, app: App;
beforeAll(() => {
  const p = journeyPlayer(foundationMapCheckpoint());
  p.act({ kind: "mapPlan", plan: "public" });
  home = p.state;
}, 30000);
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
it("未结契可以闲谈；不在场、未交图及女性旧角色不生成同行交流", () => {
  expect(home.social.bonded).toBe(false);
  expect(quietVisit(home)).not.toBeNull();
  for (const whereabouts of ["away", "missing", "shelter"] as const) {
    const s = structuredClone(home);
    s.foundationJourney.whereabouts = whereabouts;
    expect(quietVisit(s)).toBeNull();
  }
  const s = structuredClone(home);
  s.foundationJourney.heroine.map = "none";
  expect(quietVisit(s)).toBeNull();
  s.foundationJourney.heroine.map = "public";
  s.social.gender = "female";
  expect(quietVisit(s)).toBeNull();
});
it("回忆按真实路线和选择呈现，缺失处理事实时不补造雪线经历", () => {
  const s = structuredClone(home);
  expect(quietVisit(s)?.choices[1]?.speech).toContain("缓坡");
  s.foundationJourney.growth.routes.snow.choice = "swift";
  expect(quietVisit(s)?.choices[1]?.speech).toContain("风口");
  s.foundationJourney.growth.routes.snow.processed = false;
  expect(quietVisit(s)?.choices[1]?.speech).not.toMatch(/雪|风口|缓坡/);
  s.foundationJourney.heroine.map = "detour";
  expect(quietVisit(s)?.choices[0]?.speech).toContain("绕开住户");
  expect(quietVisit(s)?.choices[0]?.speech).toContain("试过的路标");
  expect(journeyPresentation(s).speech).not.toContain("图总算交出去了");
  expect(quietVisit(home)?.choices[0]?.speech).toContain("都刮去了");
});
it("断潮崖的旧账、归还约书和结契分别落在招呼、闲谈和归山里", () => {
  const s = structuredClone(home), q = s.foundationJourney;
  Object.assign(q, { reunion: true, rescue: 4, target: "companion", whereabouts: "rescued" });
  q.cliff = { word: "wait", turns: ["he", "scroll"] };
  expect(journeyPresentation(s).speech).toContain("断潮崖");
  expect(quietVisit(s)?.greeting).toContain("副图");
  q.cliff.end = "silence";
  expect(quietVisit(s)?.greeting).toContain("道友");
  expect(quietVisit(s)?.choices[1]?.body).not.toContain("碰了");
  expect(homecoming(s).recollections[0]).toContain("公图");
  delete q.cliff;
  s.ties = { choice: "release" };
  expect(journeyPresentation(s).speech).toContain("道友");
  delete s.ties;
  s.social.bonded = true;
  expect(quietVisit(s)?.greeting).not.toContain("夫君");
  q.bond = "covenant";
  expect(quietVisit(s)?.greeting).toContain("夫君");
});
it("闲谈只发人物气泡，不变月份、好感或存档；忙碌和离场清理对话", async () => {
  const game = shallowRef(home),
    busy = shallowRef(false);
  let speech = "";
  app = createApp({
    render: () =>
      h(QuietVisit, {
        game: game.value,
        busy: busy.value,
        onSpeech: (s: string) => (speech = s),
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  const before = JSON.stringify(game.value);
  const buttons = () => Array.from(document.querySelectorAll<HTMLButtonElement>('nav[aria-label="窗边闲谈"] button'));
  const panel = document.querySelector(".quiet-speech");
  buttons()[0]!.click();
  await nextTick();
  expect(speech).toContain("干道");
  expect(document.activeElement).toBe(panel?.querySelector(".speech-content"));
  game.value = structuredClone(home);
  await nextTick();
  expect(buttons()[0]?.getAttribute("aria-pressed")).toBe("true");
  buttons()[1]!.click();
  await nextTick();
  expect(speech).toContain("缓坡");
  expect(document.querySelector(".quiet-speech")).toBe(panel);
  expect(JSON.stringify(game.value)).toBe(before);
  busy.value = true;
  await nextTick();
  expect(buttons().every((b) => b.disabled)).toBe(true);
  busy.value = false;
  await nextTick();
  buttons()[2]!.click();
  await nextTick();
  expect(speech).toBe("");
  expect(buttons()).toHaveLength(0);
  game.value = {
    ...home,
    foundationJourney: { ...home.foundationJourney, whereabouts: "away" },
  };
  await nextTick();
  expect(document.querySelector("section")).toBeNull();
});

it("从人物处进入独立窗边场景，退出回原处；不叠加站姿、大面板或领域命令", async () => {
  const { default: FoundationPanel } =
    await import("../src/foundation-journey/FoundationPanel.vue");
  let commands = 0;
  app = createApp({
    render: () =>
      h(FoundationPanel, { game: home, busy: false, onAct: () => commands++ }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  async function click(label: string) {
    const button = Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes(label),
    );
    expect(button, label).toBeTruthy();
    button!.click();
    await nextTick();
    await nextTick();
  }
  const before = JSON.stringify(home);
  await click("苏婉宁");
  await click("到窗边歇脚");
  expect(document.querySelector(".quiet-visit-scene")).not.toBeNull();
  expect(document.querySelector(".narrative-stage")).toBeNull();
  expect(
    document.querySelector(".quiet-backdrop")?.getAttribute("src"),
  ).toContain("quiet-window-v1");
  await click("看看她手边的图");
  expect(document.querySelector(".quiet-speech")?.textContent).toContain(
    "干道",
  );
  document
    .querySelector(".quiet-visit-scene")!
    .dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
  await nextTick();
  await nextTick();
  expect(document.querySelector(".quiet-visit-scene")).toBeNull();
  expect(document.querySelector(".narrative-stage")).not.toBeNull();
  expect(document.activeElement?.textContent).toContain("到窗边歇脚");
  expect(commands).toBe(0);
  expect(JSON.stringify(home)).toBe(before);
});
