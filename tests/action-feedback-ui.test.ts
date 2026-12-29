import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { growthPower } from "../src/growth-feedback";
// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";
import { readFileSync } from "node:fs";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { load, save } from "../src/save";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import { formatLifeMonths } from "../src/progression";
import { readDialogue } from "./read-dialogue";
vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
let app: VueApp;
const text = () => document.body.textContent || "";
const flush = async () => {
  for (let i = 0; i < 8; i++) await nextTick();
};
function button(label: string) {
  const b = [...document.querySelectorAll("button")].find((b) =>
    b.textContent?.includes(label) || b.getAttribute("aria-label")?.includes(label),
  );
  if (!b) throw new Error(`Missing button ${label}`);
  return b;
}
async function click(label: string) {
  // Follow the home scene's visible entry before using its local controls.
  if (!document.querySelector('[role="dialog"]') && document.querySelector('.cultivation-room')) {
    const entry = ["行动一月", "修行安排", "听松擂台", "师门与委托"].includes(label) ? "案几 · 修行与杂务" : ["炼筑基丹", "闭关固本", "叩问天关"].includes(label) ? "丹炉 · 突破筹备" : "";
    if (entry && button(entry).getAttribute("aria-pressed") !== "true") { button(entry).click(); await flush(); }
  }
  button(label).click();
  await flush();
  if (label === "继续游戏" || label === "踏剑出山")
    await vi.dynamicImportSettled();
}
async function finishTravel() {
  const calls = vi.mocked(save).mock.calls.length;
  expect(document.body.textContent).not.toContain("略过行旅");
  const arrival = [...document.querySelectorAll<HTMLButtonElement>(".river-flight button, .story-travel button")]
    .find(b => b.textContent?.trim() === "跳过演出");
  if (arrival) { arrival.click(); await flush(); }
  expect(document.querySelector(".river-flight")).toBeNull();
  expect(save).toHaveBeenCalledTimes(calls);
}
function state(male = false) {
  const initial = createGame("验丹", "wood", 42, undefined, male ? "male" : null);
  initial.journey.known = ["herb"]; // Alchemy fixture has learned gathering.
  let s = dispatch(initial, {
    type: "advance",
    activity: "gather",
    months: 3,
    id: "a",
  });
  s.crafted = 1;s.qiJourney.cultivation.roots=1;s.study=4;s.sense=8;s.foundation=12; // Existing recipe retained from an earlier save.
  return dispatch(s, {
    type: "choose",
    instanceId: s.pending!.id,
    option: "promise",
    id: "b",
  });
}
async function mount(s = state(), showCave = true) {
  vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
  if (showCave && !s.qiJourney.cultivation.work && !s.foundationJourney.duel && !s.qiJourney.duel) {
    await click("洞府修行");
    await click("丹炉 · 突破筹备");
  }
}
async function finishFire() {
  await click("查看丹炉");
  for (const label of ["添火", "析出主药精华", "收小炉口", "调和辅药", "添火", "添火", "收拢成丹"])
    await click(label);
}
it("渡劫后稳固半年先盘坐行功，再出现在礼庭", async () => {
  const before = migrateSave(JSON.parse(readFileSync(
    "docs/golden-mid-to-nascent-20261116/normal-save-month3520.json", "utf8",
  )));
  await mount(before, false);
  await click("渡劫台 · 收功出关");
  expect(vi.mocked(save)).not.toHaveBeenCalled();
  await click("稳固半年");
  const feedback = () => document.querySelector(".action-feedback.expanded")!;
  expect(feedback().querySelector(".retreat-stage [data-pose='settle']")).not.toBeNull();
  expect(feedback().querySelector(".milestone-stage")).toBeNull();
  await vi.advanceTimersByTimeAsync(760);
  expect(feedback().querySelector(".retreat-stage [data-pose='meditate'] img")?.getAttribute("src"))
    .toBe("/art/hero-life/nascent-meditate.webp");
  await click("跳过演出");
  expect(feedback().querySelector(".retreat-stage")).toBeNull();
  expect(feedback().querySelector(".milestone-stage[data-kind='emergence'] .standing")).not.toBeNull();
  expect(feedback().textContent).toContain("6 个月");
  expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
  expect(vi.mocked(save).mock.lastCall![0].month).toBe(before.month + 6);
  await click("知晓结果");
  expect(document.querySelector(".arrival-verse")?.textContent).toContain("第四卷");
  await click("步入礼庭");
  expect(document.querySelector(".arrival-verse")).toBeNull();
  expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
});
beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  vi.mocked(save).mockReset().mockResolvedValue();
});
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.useRealTimers();
});
it("筑基结果把已经立下的青嶂旧阵约定接到关口", async () => {
  const { expeditionSession } = await import("../tools/expedition-simulation");
  const { foundationStep } = await import("../tools/foundation-playthrough");
  const route = expeditionSession();
  route.send({ type: "expedition", action: "accept" });
  route.send({ type: "expedition", action: "enter" });
  route.fight();
  route.send({ type: "supplies" });
  route.send({ type: "expedition", action: "healArray" });
  while (true) {
    const step = foundationStep(route.state);
    if (step.type === "break") break;
    route.send(step);
  }
  route.send({ type: "road", action: "pass" });
  await mount(route.state);
  await click("叩问天关");
  await click("凝神，开始三段行功");
  for (const label of ["以神识引导灵流", "循诀分股", "循熟练功法凝聚", "服丹叩关", "跳过演出"])
    await click(label);
  expect(vi.mocked(save).mock.lastCall![0].realm).toBe(1);
  const writes = vi.mocked(save).mock.calls.length;
  await click("出关 · 重返青嶂旧阵");
  expect(document.querySelector(".road-panel .narrative-goal")?.textContent).toContain("青嶂去守退路");
  expect(vi.mocked(save).mock.calls).toHaveLength(writes);
});
it("shows committed ingredients, manual fire control, then the actual pill reward",async()=>{
 await mount();await click('炼筑基丹');
 expect(vi.mocked(save).mock.lastCall?.[0].pills).toBe(0);
 expect(text()).toContain('丹炉 · 筑基丹行炉');
 expect(vi.mocked(save).mock.lastCall?.[0].stones).toBe(4);
 const stage = document.querySelector('[data-stage="practice-alchemy"]')!;
 expect(stage.querySelector('.narrative-goal')?.textContent).toContain('芝片还硬');
 expect(stage.querySelector('[data-hotspot="work"] .furnace')).not.toBeNull();
 expect(stage.querySelector('.hotspot-mark, .narrative-inspector')).toBeNull();
 const writes = vi.mocked(save).mock.calls.length;
 await click('查看丹炉');
 expect(stage.querySelector('.narrative-inspector')?.textContent).toContain('添火');
 await click('收起现场操作');
 expect(stage.querySelector('.narrative-inspector')).toBeNull();
 expect(save).toHaveBeenCalledTimes(writes);
 await finishFire();
 expect(document.querySelector('[role="dialog"]')?.textContent).toContain('开炉成丹');
 expect(vi.mocked(save).mock.lastCall?.[0].pills).toBe(1);
 await vi.advanceTimersByTimeAsync(10000);
 expect(document.querySelector('[role="dialog"]')).not.toBeNull();
 await click('知晓结果');expect(document.querySelector('[role="dialog"]')).toBeNull();
});

it("blocks duplicate clicks while saving and while the result is open", async () => {
  let finish!: () => void;
  vi.mocked(save).mockImplementation(
    () => new Promise<void>((resolve) => (finish = resolve)),
  );
  await mount();
  const refine = button("炼筑基丹");
  refine.click();
  refine.click();
  await flush();
  expect(save).toHaveBeenCalledTimes(1);
  expect(text()).toContain("正在保存");
  finish();
  await flush();
  refine.click();
  await flush();
  expect(save).toHaveBeenCalledTimes(1);
  expect(text()).toContain("筑基丹行炉");
});
it("never shows a successful receipt or applies resources on save failure", async () => {
  vi.mocked(save).mockRejectedValue(new Error("存储不可用"));
  await mount();
  await click("炼筑基丹");
  expect(text()).toContain("存储不可用");
  expect(document.querySelector(".action-feedback")).toBeNull();
  expect(button("炼筑基丹").disabled).toBe(false);
});
it("shows the foundation reflection only after a failed attempt is saved and lets the player reread it after reload", async () => {
  const s = state();
  s.seed = 15872;
  s.qi = 360;
  s.qiJourney.gates = 2;
  s.pills = 1;
  s.foundationSetback = { streak: 1 };
  s.ascension = { realm: 0, step: 3, strain: 2, history: ['引气', '稳脉', '凝聚'] };
  await mount(s, false);

  vi.mocked(save).mockRejectedValueOnce(new Error('试写未成功'));
  await click('服丹叩关');
  expect(text()).toContain('试写未成功');
  expect(document.querySelector('[aria-label="丹炉夹页"]')).toBeNull();

  await click('服丹叩关');
  expect(text()).not.toContain("跳过演出");
  await vi.advanceTimersByTimeAsync(3000);
  await flush();
  const dialog = document.querySelector('[role="dialog"]')!;
  expect(dialog.textContent).toContain('判定 100/100');
  expect(dialog.querySelector('[aria-label="破境前后战力"]')).toBeNull();
  expect(dialog.querySelector('[aria-label="丹炉夹页"]')?.textContent).toContain('用两株灵草调和一层');
  const saved = vi.mocked(save).mock.lastCall![0];
  expect(saved.foundationSetback?.streak).toBe(2);
  app.unmount();
  document.body.innerHTML = '';

  await mount(migrateSave(JSON.parse(JSON.stringify(saved))));
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  const summary = [...document.querySelectorAll('summary')].find(el => el.textContent === '重读丹炉夹页');
  expect(summary?.parentElement?.textContent).toContain('用两株灵草调和一层');
  expect(vi.mocked(save)).toHaveBeenCalledTimes(2);
});
it.each([1, 123456])(
  "makes seed %s breakthrough outcome visible after confirmation closes",
  async (seed) => {
    const s = state(true);
    s.seed = seed;
    s.qi = 360;
    s.qiJourney.gates = 2;
    s.pills = 1;
    s.herbs = Math.max(s.herbs,6);
    await mount(s);
    await click("叩问天关");
    await click("凝神，开始三段行功");
    for(let n=0;n<3;n++) await click("以灵草药气调和");
    await click("服丹叩关");
    expect(document.querySelector('#feedback-title')?.textContent).toBe('凝神叩关');
    expect(document.querySelector('.milestone-stage[data-kind="foundation"]')).not.toBeNull();
    expect(document.querySelector('[data-cinema="foundation"]')).toBeTruthy();
    await click("跳过演出");
    expect(document.querySelector('[data-cinema]')).toBeNull();
    const result = document.querySelector('[role="dialog"]')?.textContent;
    expect(result).toContain("筑基已成");
    expect(result).toContain("1 → 0");
    expect(save).toHaveBeenCalledTimes(5);

    const beforeLesson = vi.mocked(save).mock.lastCall![0];
    const beforeBreak = vi.mocked(save).mock.calls.at(-2)![0];
    const gains = document.querySelector('[aria-label="破境前后战力"]')!;
    for (const key of ['hp', 'damage', 'armor'] as const) {
      expect(gains.textContent).toContain(`${growthPower(beforeBreak)[key]} → ${growthPower(beforeLesson)[key]}`);
    }
    expect(document.querySelector('.receipt-confirmation')?.textContent).toContain("去行前居学御剑");
    await click("出关 · 去行前居学御剑");
    expect(document.querySelector(".arrival-verse")?.textContent).toContain("第二卷");
    expect(document.querySelector(".sword-flight-lesson")).toBeNull();
    await click("踏剑出山");
    expect(document.activeElement?.textContent).toContain("试剑坡");
    expect(text()).not.toContain("等绳落下，缓缓托剑");
    const lesson = document.querySelector(".sword-flight-lesson")!;
    const mentor = lesson.querySelector('[data-hotspot="mentor"]')!;
    expect(mentor.getAttribute("aria-label")).toBe("季衡");
    expect(mentor.querySelector(".hotspot-mark")).toBeNull();
    expect(await readDialogue(lesson)).toContain("来，站我这边，石上干些");
    expect(text()).toContain("等绳落下，缓缓托剑");
    (lesson.querySelector('[aria-label="收起现场操作"]') as HTMLButtonElement).click();
    await flush();
    expect(lesson.isConnected).toBe(true);
    expect(document.activeElement).toBe(mentor);
    expect(mentor.getAttribute('aria-pressed')).toBe('false');
    const stone = lesson.querySelector<HTMLButtonElement>('[data-hotspot="stone"]')!;
    expect(stone.getAttribute('aria-label')).toContain('试剑石');
    stone.click();
    await flush();
    const trial = lesson.querySelector('[aria-label="试剑石练习"]')!;
    expect(trial.textContent).toContain('炼气推演');
    expect(trial.textContent).toContain('筑基');
    expect(trial.textContent).toContain('一击破阵');
    expect(stone.querySelector('.stone-impact')).toBeTruthy();
    const first = trial.textContent;
    await click("破绽反击");
    expect(trial.textContent).not.toBe(first);
    await click("守势化劲");
    expect(trial.textContent).toBe(first);
    expect(lesson.textContent).not.toContain("同境问招"); // Legacy fixture has not completed the opening journey.
    expect(save).toHaveBeenCalledTimes(5);
    (mentor as HTMLButtonElement).click();
    await flush();
    expect(await readDialogue(lesson)).toContain("来，站我这边，石上干些");
    expect(save).toHaveBeenCalledTimes(5);
    await click("趁风托剑");
    expect(document.activeElement).toBe(lesson.querySelector('.speech-content'));
    expect(await readDialogue(lesson)).toContain("方才那一下震着手了吧");
    expect(text()).toContain("剑脊磕回了石面");
    await click("等绳落下，缓缓托剑");
    expect(text()).not.toContain("踏剑试飞 · 一月");
    expect(await readDialogue(lesson)).toContain("我在坡上看着你落地");
    expect(save).toHaveBeenCalledTimes(5);
    vi.mocked(save).mockRejectedValueOnce(new Error("试飞存档失败"));
    await click("踏剑试飞 · 一月");
    expect(text()).toContain("试飞存档失败");
    expect(document.querySelector('.river-flight')).toBeNull();
    await click("踏剑试飞 · 一月");
    const afterLesson = vi.mocked(save).mock.lastCall![0];
    expect(afterLesson.wayfaring.swordFlight).toBe('practiced');
    expect(afterLesson.foundationJourney.location).toBe('home');
    expect(afterLesson.month).toBe(beforeLesson.month + 1);
    expect([afterLesson.herbs, afterLesson.stones]).toEqual([beforeLesson.herbs, beforeLesson.stones]);
    expect(document.querySelector('.sword-flight-lesson .river-flight[data-mode="flight"]')).not.toBeNull();
    await click("收剑落地");
    expect(text()).toContain("御剑初试 · 起落已稳");
    expect(document.querySelector('.sword-flight-lesson .river-flight[data-phase="arrived"]')).not.toBeNull();
    expect(save).toHaveBeenCalledTimes(7);
    expect(document.activeElement?.textContent).toContain("接着走青嶂旧路");
    expect(button("回行前居 · 拜访药谷和器坊").disabled).toBe(false);
    if (seed === 1) {
      await click("接着走青嶂旧路");
      expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('road');
    } else {
      await click("回行前居 · 拜访药谷和器坊");
      expect(document.querySelector('[aria-label="山下故人与成长委托"]')).not.toBeNull();
      expect(document.querySelector('.river-flight')).toBeNull();
    }
    expect(save).toHaveBeenCalledTimes(7);
  },
);
it.each(["跳过", "走完"])("山口药队动身后先走往返路，%s后交差，月份和灵草只扣一次", async mode => {
  const s = state(true);
  s.adventure.step = "done";
  s.qi = 150;
  s.qiJourney.preparations[0]!.medicine = 3;
  s.journey.branch = "dan";
  s.recognition.office = 1;
  s.recognition.affiliation = s.journey.branch;
  s.herbs = 10;
  await mount(s);
  await click("师门与委托");
  await click("备药稳行");
  expect(document.querySelector(".story-travel h2")?.textContent).toContain("山口药站");
  expect(document.querySelector(".story-travel .depart")).toBeNull();
  expect(document.querySelector(".feedback-layer")).toBeNull();
  expect(document.querySelector(".story-travel .path-traveler")).not.toBeNull();
  if (mode === "跳过") await click("跳过演出");
  else {
    await vi.advanceTimersByTimeAsync(12000);
    await flush();
  }
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(document.querySelector(".feedback-layer")).not.toBeNull();
  expect(save).toHaveBeenCalledOnce();
  expect(vi.mocked(save).mock.lastCall?.[0]).toMatchObject({ month: s.month + 1, herbs: 8 });
});
it("在洞府满十八岁先完成修行，收功后可主动看溪边照影，不重算月份", async () => {
  const s = state(true);
  s.age = 215;
  s.month = 47;
  s.story.stage = "resolved";
  s.story.choice = "self";
  s.adventure.step = "done";
  s.journey.learning.book = true;
  s.journey.main = "spring";
  s.journey.known.push("spring");
  s.qi = 150;
  await mount(s);
  await click("蒲团 · 打坐修行");
  await click("行动一月");
  expect(vi.mocked(save).mock.lastCall?.[0].age).toBe(216);
  expect(document.querySelector('[data-cinema="comingOfAge"]')).toBeNull();
  await vi.advanceTimersByTimeAsync(5500);
  await flush();
  expect(text()).toContain("年满十八");
  await click("溪边照影");
  expect(document.querySelector('[data-cinema="comingOfAge"]')).not.toBeNull();
  await click("跳过演出");
  expect(text()).not.toContain("溪边照影");
  expect(save).toHaveBeenCalledOnce();
});
it("shows interrupted alchemy before the pending letter and never advances that story automatically", async () => {
  const s = state();
  s.month = 10;
  s.age = 202;
  await mount(s);
  await click("炼筑基丹");
  expect(text()).not.toContain("跳过演出");
  await vi.advanceTimersByTimeAsync(3000);
  await flush();
  expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(1);
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
    "炼丹中断",
  );
  expect((vi.mocked(save).mock.calls[0][0] as State).pills).toBe(s.pills);
  expect((vi.mocked(save).mock.calls[0][0] as State).stones).toBe(s.stones);
  await click("知晓结果");
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
    "未寄",
  );
  expect((vi.mocked(save).mock.calls[0][0] as State).pending?.kind).toBe(
    "letter",
  );
});
it("returns to a submitted commission after the first letter, then offers manual first-relic fitting", async () => {
  const initial = createGame("炉房试剑", "wood", 42);
  initial.stones = 30;
  initial.herbs = 4;
  const scene = dispatch(initial, { type: "advance", activity: "work", months: 2, id: "before-first-letter" });
  await mount(scene);
  await click("储物袋");
  await click("前往丹药与法器准备");
  [...document.querySelectorAll<HTMLButtonElement>(".workshop-toolbar button")]
    .find(b => b.textContent?.trim() === "法器")!.click();
  await flush();
  expect(document.querySelector(".workshop-item-heading h3")?.textContent).toBe("听松灵剑");
  await click("委托炼制");
  const interrupted = vi.mocked(save).mock.lastCall![0];
  expect(interrupted.pending?.kind).toBe("meeting");
  expect(interrupted.stones).toBe(scene.stones);
  expect(interrupted.herbs).toBe(scene.herbs);
  expect(interrupted.journey.relics.sword).toBe(0);
  await click("快进本段");
  await click("替他送信");
  expect(document.querySelector(".workshop-item-heading h3")?.textContent).toBe("听松灵剑");
  await click("委托炼制");
  expect(vi.mocked(save).mock.lastCall![0].journey.equipped).toBe(null);
  if (text().includes("跳过演出")) await click("跳过演出");
  await click("查看并装配听松灵剑");
  expect(document.querySelector(".item-detail h3")?.textContent).toBe("听松灵剑");
  const beforeEquip = vi.mocked(save).mock.calls.length;
  await click("装配听松灵剑");
  expect(vi.mocked(save)).toHaveBeenCalledTimes(beforeEquip + 1);
  expect(vi.mocked(save).mock.lastCall![0].journey.equipped).toBe("sword");
});

it.each(["resume", "decline"] as const)("the exact interrupted vial commission survives reload through the letter, with an explicit %s choice", async answer => {
  const initial = createGame("药坪制瓶", "wood", 42);
  initial.stones = 28;
  initial.herbs = 4;
  const scene = dispatch(initial, { type: "advance", activity: "cultivate", months: 2, id: "commission-next-month" });
  expect(scene.month).toBe(2);
  expect(scene.stones).toBe(28);
  await mount(scene, false);
  await click("储物袋");
  await click("前往丹药与法器准备");
  await click("法器");
  await click("归元灵瓶");
  await click("委托炼制");
  const interrupted = vi.mocked(save).mock.lastCall![0];
  expect(interrupted.pending?.kind).toBe("meeting");
  expect(interrupted.stones).toBe(scene.stones);
  expect(interrupted.herbs).toBe(scene.herbs);
  expect(interrupted.journey.relics.vial).toBe(0);
  app.unmount();
  await mount(migrateSave(JSON.parse(JSON.stringify(interrupted))), false);
  await click("快进本段");
  await click("买药相助");
  expect(document.querySelector(".workshop-item-heading h3")?.textContent).toBe("归元灵瓶");
  expect(document.querySelector(".workshop-order:has(.interrupted-order)")?.textContent).toContain("委托炼制");
  const replied = vi.mocked(save).mock.lastCall![0];
  expect(replied.journey.relics.vial).toBe(0);
  expect(replied.stones).toBe(20);
  expect(vi.mocked(save)).toHaveBeenCalledTimes(2);
  app.unmount();
  await mount(migrateSave(JSON.parse(JSON.stringify(replied))), false);
  expect(document.querySelector(".workshop-item-heading h3")?.textContent).toBe("归元灵瓶");
  if (answer === "decline") {
    await click("先搁下这次筹备");
    expect(document.querySelector(".interrupted-order")).toBeNull();
    expect(vi.mocked(save)).toHaveBeenCalledTimes(2);
    app.unmount();
    await mount(replied, false);
    expect(document.querySelector(".workshop-item-heading")).toBeNull();
  } else {
    expect(button("重新委托炼制").disabled).toBe(true);
    await click("劳作筹灵石");
    const funded = vi.mocked(save).mock.lastCall![0];
    expect(funded.stones).toBeGreaterThanOrEqual(28);
    expect(funded.journey.relics.vial).toBe(0);
    expect(button("重新委托炼制").disabled).toBe(false);
    app.unmount();
    await mount(migrateSave(JSON.parse(JSON.stringify(funded))), false);
    await click("重新委托炼制");
    const completed = vi.mocked(save).mock.lastCall![0];
    expect(completed.journey.relics.vial).toBe(1);
    expect(completed.month).toBe(funded.month + 1);
    expect(completed.stones).toBe(funded.stones - 28);
    expect(completed.herbs).toBe(funded.herbs - 4);
  }
});
it("ordinary actions keep animation non-blocking and show saved deltas after it ends", async () => {
  await mount();
  await click("行动一月");
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(document.querySelector(".receipt-dock")).toBeNull();
  expect(document.querySelector(".practice-outcome")).toBeNull();
  await click("案几 · 修行与杂务");
  await click("行动一月");
  expect(save).toHaveBeenCalledTimes(2);
});
it("Escape dismisses the completed alchemy result without another transaction",async()=>{
 await mount();await click('炼筑基丹');await finishFire();
 const count=vi.mocked(save).mock.calls.length;
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await flush();
 expect(document.querySelector('[role="dialog"]')).toBeNull();expect(save).toHaveBeenCalledTimes(count);
});

it("reduced motion still requires actual fire control before a pill exists",async()=>{
 const match=vi.spyOn(window,'matchMedia').mockReturnValue({matches:true} as MediaQueryList);
 try{await mount();await click('炼筑基丹');expect(vi.mocked(save).mock.lastCall?.[0].pills).toBe(0);await finishFire();expect(vi.mocked(save).mock.lastCall?.[0].pills).toBe(1);}finally{match.mockRestore();}
});

it("读回药脉后点芝草只看根脉，亲手采齐第三段才收下主药", async () => {
  const s = state();
  s.qiJourney.cultivation.work = { kind: "herb", progress: 2, pressure: 2, vigor: 8, prepared: false, turn: 4 };
  await mount(s);
  const stage = document.querySelector('[data-stage="practice-herb"]')!;
  expect(stage.closest('.scene-first')).toBeNull();
  expect(stage.querySelectorAll('.narrative-goal p')).toHaveLength(1);
  expect(stage.querySelector('.narrative-inspector, .hotspot-mark')).toBeNull();
  expect(stage.querySelector('[data-hotspot="work"] img')).not.toBeNull();
  await click('查看玉髓芝根脉');
  expect(stage.textContent).toContain('完整根段 2/3');
  expect(stage.textContent).toContain('采不到根段 · 余力−4');
  await click('收起现场操作');
  await click('查看玉髓芝根脉');
  expect(save).not.toHaveBeenCalled();
  await click('布绳护根');
  expect(stage.textContent).toContain('采齐最后一段');
  expect(stage.querySelector(".last-step")?.textContent).toContain("护根绳");
  expect(document.querySelector(".receipt-dock")).toBeNull();
  expect(vi.mocked(save).mock.lastCall![0].qiJourney.cultivation.roots).toBe(s.qiJourney.cultivation.roots);
  await click('循根采取');
  const end = vi.mocked(save).mock.lastCall![0];
  expect(end.qiJourney.cultivation.roots).toBe(s.qiJourney.cultivation.roots + 1);
  expect(document.body.textContent).toContain("玉髓芝已收入药匣");
  expect(end.month).toBe(s.month);
});

it("辨流能连采两段，余力耗尽时不误报采齐", async () => {
  const s = state();
  s.sense = 8;
  s.qiJourney.cultivation.work = { kind: "herb", progress: 1, pressure: 2, vigor: 5, prepared: false, turn: 2 };
  await mount(s);
  await click("查看玉髓芝根脉");
  const stage = document.querySelector('[data-stage="practice-herb"]')!;
  expect(stage.textContent).toContain("可连采 2 段");
  await click("辨流引隙");
  await click("循根采取");
  expect(stage.textContent).toContain("采齐最后一段");
  await click("布绳护根");
  expect(stage.textContent).not.toContain("采齐最后一段");
  expect(stage.textContent).toContain("余力耗尽，会受伤");
  await click("循根采取");
  const end = vi.mocked(save).mock.lastCall![0];
  expect(end.qiJourney.cultivation.roots).toBe(s.qiJourney.cultivation.roots);
  expect(end.injury).toBe(s.injury + 1);
});

it("refresh during fire control resumes the committed furnace without duplicating ingredients", async () => {
  await mount();
  await click("炼筑基丹");
  const committed = vi.mocked(save).mock.calls[0][0];
  app.unmount();
  document.body.innerHTML = "";
  await mount(committed);
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(save).toHaveBeenCalledTimes(1);
  expect(text()).toContain("筑基丹");
  expect(document.querySelector('[data-stage="practice-alchemy"]')!.closest(".scene-first")).toBeNull();
  expect(committed.pills).toBe(0);expect(committed.qiJourney.cultivation.work?.kind).toBe("alchemy");
  await finishFire();expect(vi.mocked(save).mock.lastCall?.[0].pills).toBe(1);
});
it("automatic queued alchemy does not require dismissing a modal every tick", async () => {
  const s = state();
  s.journey.queue = [{ action: "refine", remaining: 1 }];
  await mount(s);
  await click("修行安排");
  const labels = [...document.querySelectorAll("button")].map(
    (b) => b.textContent,
  );
  const run = labels.find((label) => label?.includes("执行安排"));
  expect(run).toBeTruthy();
  await click(run!);
  await vi.advanceTimersByTimeAsync(800);
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(document.querySelector(".receipt-dock")?.textContent).toContain(
    "主辅药已入炉",
  );
  expect(vi.mocked(save).mock.lastCall?.[0].pills).toBe(0);
});
it("keeps discoveries inside the scene and shows a named arrival without a blocking receipt", async () => {
  await mount(createGame("行者", "wood"));
  await click("当前冒险");
  await click("漂回的药篓");
  expect(vi.mocked(save).mock.lastCall?.[0].adventure.clue).toBe(true);
  expect(document.querySelector(".settled-response")?.textContent).toContain(
    "青瘴粉",
  );
  expect(document.querySelector(".receipt-dock")).toBeNull();
  await click("上山石阶");
  expect(vi.mocked(save).mock.lastCall?.[0].adventure.step).toBe("ferry");
  await click("我叫行者");
  await click("上山找温蘅");
  await click("劳烦你带路");
  expect(vi.mocked(save).mock.lastCall?.[0].adventure.step).toBe("apothecary");
  expect(document.querySelector(".scene-objective")?.textContent).toContain("温蘅接过湿布");
  expect(document.querySelector(".scene-arrival")?.textContent).toContain(
    "抵达 · 山门药庐",
  );
  await click("温蘅 · 药炉");
  expect(button("请温蘅").disabled).toBe(false);
  await vi.advanceTimersByTimeAsync(4200);
  expect(document.querySelector(".scene-arrival")).toBeNull();
  await click("请温蘅");
  await click("文火温养");
  await click("雾林入口");
  expect(vi.mocked(save).mock.lastCall?.[0].adventure.step).toBe("forest");
  await click("枝上的红绳");
  await click("循红绳寻找药工");
  await click("崩裂的阵门");
  await click("以药草安抚");
  expect(document.querySelector(".scene-arrival")).toBeNull();
  expect(text()).toContain("山祠药圃");
  expect(text()).toContain("药工已脱险");
});
it("NPC choices have a named response, affection and memory before returning to interactions", async () => {
  await mount(mistCheckpoint());
  await click("人物关系");
  await click("赴约 · 一月");
  expect(document.querySelector(".story-travel .depart")).toBeNull();
  await finishTravel();
  await click("快进本段");
  await click("用研读所得标出安全通路");
  expect(document.querySelector(".action-feedback.playing")).toBeNull();
  const dialog = document.querySelector("[role=dialog]");
  expect(dialog?.textContent).toContain("苏婉宁");
  expect(dialog?.textContent).toContain("共同记忆 · 共勘旧路");
  expect(dialog?.textContent).toContain("+16");
  expect(dialog?.querySelector(".reply-person")).not.toBeNull();
  expect(dialog?.textContent).not.toContain("山门暂掩");
  await click("知晓结果");
  expect(document.querySelector("[role=dialog]")?.textContent).toContain(
    "人物关系",
  );
  expect(document.querySelector(".social-content")).not.toBeNull();
});
it("NPC response is not fabricated on save failure", async () => {
  await mount(mistCheckpoint());
  await click("人物关系");
  await click("赴约 · 一月");
  expect(document.querySelector(".story-travel .depart")).toBeNull();
  await finishTravel();
  vi.mocked(save).mockRejectedValueOnce(new Error("保存失败"));
  await click("快进本段");
  await click("用研读所得标出安全通路");
  expect(document.querySelector(".reply-person")).toBeNull();
  expect(document.querySelector("[role=dialog]")?.textContent).toContain(
    "同行 · 雨中的旧路",
  );
});
it("combat shows damage at the controls, gates rapid follow-up and keeps the final result", async () => {
  const s = dispatch(mistCheckpoint(), {
    type: "arenaScout",
    id: "scout-test",
  });
  await mount(s);
  await click("听松擂台");
  await click("炼气组");
  expect(button("登台挑战").textContent).toContain("一月 / 灵石 4");
  await click("登台挑战");
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(document.querySelector(".duel-board")).not.toBeNull();
  await vi.advanceTimersByTimeAsync(650);
  await click("破势");
  expect(document.querySelector(".combat-receipt")?.textContent).toContain(
    "破势，逼开了他护住的中路",
  );
  expect(document.querySelector(".combat-intent")?.textContent).toContain(
    "对手",
  );
  expect(document.querySelector(".receipt-dock")).toBeNull();
  await vi.advanceTimersByTimeAsync(300);
  expect(document.querySelector(".arena-field .combat-field")?.getAttribute("data-phase")).toBe("impact");
  expect(button("破势").disabled).toBe(true);
  await click("破势");
  expect(save).toHaveBeenCalledTimes(2);
  for (let i = 0; i < 2 && document.querySelector(".duel-board"); i++) {
    await vi.advanceTimersByTimeAsync(650);
    await click(i === 0 ? "破势" : "守息");
  }
  expect(document.querySelector(".arena-field .combat-field")?.getAttribute("data-phase")).toBe("approach");
  expect(document.querySelector(".arena-outcome,.feedback-layer,.story-travel")).toBeNull();
  await vi.advanceTimersByTimeAsync(1000);
  expect(document.querySelector(".battle-settlement")?.getAttribute("data-tone")).toBe("success");
  expect(document.querySelector(".feedback-layer,.story-travel")).toBeNull();
  const resultDialog = document.querySelector<HTMLElement>(".battle-settlement")!;
  expect(resultDialog.textContent).toContain("初登试剑榜");
  expect(resultDialog.textContent).toContain("归元息");
  expect(resultDialog.textContent).toContain("赛后邀约");
  expect(resultDialog.textContent).toContain("灵石 +4 下品");
  expect(resultDialog.textContent).toContain("经过 1 月");
  const savesAfterBattle = vi.mocked(save).mock.calls.length;
  await click("回到试剑榜");
  expect(document.querySelector(".trial-board")).not.toBeNull();
  expect(document.querySelector(".story-travel")).toBeNull();
  expect(save).toHaveBeenCalledTimes(savesAfterBattle);
});
it("ordinary scene results stay readable beyond the toast timeout", async () => {
  await mount();
  await click("行动一月");
  expect(document.querySelector(".practice-outcome")).toBeNull();
  await vi.advanceTimersByTimeAsync(4000);
  await flush();
  expect(document.querySelector(".practice-outcome")?.textContent).toContain("修为");
  await vi.advanceTimersByTimeAsync(10000);
  expect(document.querySelector(".practice-outcome")?.textContent).toContain("修为");
  expect(document.querySelector("[role=dialog]")).toBeNull();
  expect(save).toHaveBeenCalledTimes(1);
});

it("cancels an appointment-crossing retreat without advancing time and explains the safe alternative", async () => {
  let s = state();
  let id = 0;
  const startingMonth = s.story.deadline - 6;
  while (s.month < startingMonth) {
    s = dispatch(
      s,
      s.pending
        ? {
            type: "choose",
            instanceId: s.pending.id,
            option: s.pending.kind === "letter" ? "listen" : "herbs",
            id: `retreat-help-${id++}`,
          }
        : {
            type: "advance",
            activity: "work",
            months: Math.min(12, startingMonth - s.month),
            id: `retreat-help-${id++}`,
          },
    );
  }
  expect(s.story.stage).toBe("waiting");
  await mount(s);
  await click("闭关固本");
  const dialog = document.querySelector('[role="dialog"]');
  expect(dialog?.textContent).toContain("这次闭关将错过约期");
  expect(dialog?.textContent).toContain("寻常行事遇上赴约之期，自会停下");
  await click("暂不闭关 · 保留约定");
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(save).not.toHaveBeenCalled();
  expect(text()).toContain(`修行 ${formatLifeMonths(startingMonth)}`);
});
it("从人物页和 E 都能直达装备，B 仍从全部物品打开", async () => {
  const game = state();
  game.journey.relics.sword = 1;
  game.journey.equipped = "sword";
  game.injury = 2;
  await mount(game, false);
  const key = async (key: string) => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    await flush();
  };
  const active = () => document.querySelector('.inventory-panel .panel-tabs [aria-pressed="true"]')?.textContent?.trim();
  await key("c");
  expect(document.querySelector(".profile .injury-impact button")?.textContent).toContain("静养一月");
  [...document.querySelectorAll<HTMLButtonElement>(".profile nav button")]
    .find(button => button.textContent?.includes("装备"))!.click();
  await flush();
  expect(active()).toBe("装备");
  await key("Escape");
  await key("b");
  expect(active()).toBe("全部");
  await key("Escape");
  await key("E");
  expect(active()).toBe("装备");
  expect(document.querySelector(".item-detail")?.textContent).toContain("听松灵剑");
  expect(save).not.toHaveBeenCalled();
});
it("opens character and inventory overlays without advancing the world", async () => {
  await mount();
  const before = vi.mocked(save).mock.calls.length;
  const profile = document.querySelector<HTMLButtonElement>('[aria-label="人物属性"]')!;
  expect(profile.querySelector(".profile-key")?.textContent).toBe("属性");
  expect(profile.getAttribute("aria-keyshortcuts")).toBe("C");
  profile.click();
  await flush();
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
    "年岁 / 寿元",
  );
  document.querySelector<HTMLButtonElement>('[aria-label="关闭面板"]')!.click();
  await flush();
  await click("储物袋");
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
    "当前灵器",
  );
  expect(vi.mocked(save).mock.calls.length).toBe(before);
});

it("sect duties withhold rewards until actual scene decisions are complete",async()=>{
 const member=state();member.journey.branch='dan';await mount(member);await click('师门与委托');await click('整理旧卷');
 expect(vi.mocked(save).mock.lastCall?.[0].journey.duties).toBe(0);
 for(let n=0;n<3;n++){
  const progress=vi.mocked(save).mock.lastCall![0].qiJourney.cultivation.work!;
  await click(['据同日原签校正','留出缺文','保留两条'][progress.pressure]!);
 }
 expect(vi.mocked(save).mock.lastCall?.[0].journey.duties).toBe(1);
 expect(document.querySelector('[role="dialog"]')?.textContent).toContain('验收完成');
});

it("withdrawing a sect duty does not describe an unearned result as secured",async()=>{
 const member=state();member.journey.branch='dan';await mount(member);await click('师门与委托');await click('守护夜路');
 const started=vi.mocked(save).mock.lastCall![0];await click('收手退回');
 const returned=vi.mocked(save).mock.lastCall![0],dialog=document.querySelector('[role="dialog"]');
 expect(dialog?.textContent).toContain('收势退回');expect(dialog?.textContent).toContain('本次未领取成果；可以休整后重新尝试。');expect(dialog?.textContent).not.toContain('成果已稳妥记下');
 expect(returned.journey.duties).toBe(started.journey.duties);expect(returned.stones).toBe(started.stones);expect(returned.herbs).toBe(started.herbs);expect(returned.month).toBe(started.month);
});

it("returns to the selected exploration place after a modal result", async () => {
  const s = mistCheckpoint();
  s.journey.maps.valley = 3;
  s.journey.approach = "trace";
  s.journey.maps.peak = 3;
  s.journey.encounters.peak = {
    kind: "raider",
    aid: "none",
    passed: true,
    attempts: 1,
    lastRoll: 1,
    lastChance: 100,
    outcome: "win",
  };
  s.journey.maps.sea = 2;
  s.journey.encounters.sea = {
    kind: "raider",
    aid: "none",
    passed: true,
    attempts: 1,
    lastRoll: 1,
    lastChance: 100,
    outcome: "win",
  };
  await mount(s);
  await click("地图");
  await click("道友寻亲");
  const atlas = document.querySelector<HTMLDetailsElement>(".family-atlas")!;
  atlas.open = true;
  atlas.dispatchEvent(new Event("toggle"));
  await flush();
  atlas.querySelector<HTMLButtonElement>('button[aria-label^="雾海孤灯，"]')!.click();
  await flush();
  const explore = [
    ...document.querySelectorAll<HTMLButtonElement>(".map-card button"),
  ].find((b) => b.textContent?.includes("把亲笔信送回陆家") && !b.disabled)!;
  explore.click();
  await flush();
  expect(text()).toContain("一封终于到家的信");
  await click("知晓结果");
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
    "家书已到，家门仍在",
  );
  const returnScene = document.querySelector('[data-family-site="sea"][data-step="3"]');
  expect(returnScene?.querySelector("h2")?.textContent).toBe("陆家灯下");
  const returnLabel = s.foundationJourney.location === "home" && s.foundationJourney.ferry === 0 && s.adventure.road.surveyed
    ? "回听松行前居"
    : "续走筑基行旅";
  await click(returnLabel);
  expect(document.querySelector('[data-chapter="foundation"] .foundation-panel')).toBeTruthy();
  expect(document.querySelector('[data-family-site="sea"]')).toBeNull();
});

it.each([['peak', 'win', '雾岭古道'], ['sea', 'loss', '雾海孤灯']] as const)(
  'shows the saved one-attempt encounter result in %s (%s)', async (place, verdict, name) => {
    const state = mistCheckpoint();
    state.journey.maps.valley = 3;
    state.journey.approach = 'trace';
    if (place === 'sea') {
      state.journey.maps.peak = 3;
      state.journey.encounters.peak = { kind: 'raider', aid: 'none', passed: true, attempts: 1, lastRoll: 1, lastChance: 100, outcome: 'win' };
    }
    state.journey.maps[place] = 1;
    state.journey.encounters[place] = { kind: 'raider', aid: 'none', passed: false, attempts: 0, lastRoll: 0, lastChance: 0, outcome: 'none' };
    if (verdict === 'loss') state.injury = 2;
    for (let index = 1; index < 200; index++) {
      state.seed = 2936429 * index;
      const preview = dispatch(state, { type: 'challenge', mode: 'fight', place, id: 'result-prediction' });
      if (preview.journey.encounters[place]?.outcome === verdict) break;
    }
    expect(validState(state)).toBe(true);
    await mount(state);
    await click('地图');
    await click('道友寻亲');
    const atlas = document.querySelector<HTMLDetailsElement>('.family-atlas')!;
    atlas.open = true;
    atlas.dispatchEvent(new Event('toggle'));
    await flush();
    atlas.querySelector<HTMLButtonElement>(`button[aria-label^="${name}，"]`)!.click();
    await flush();
    const siteLine = () => document.querySelector('.family-field .site-line')?.textContent;
    const openingLine = place === 'peak' ? '把图搁石头上' : '想靠岸？先把怀里';
    expect(siteLine()).not.toContain(openingLine);
    const traveler = document.querySelector<HTMLButtonElement>('button.blocking-traveler')!;
    expect(traveler.getAttribute('aria-label')).toContain('乌灯客');
    traveler.click();
    await flush();
    expect(siteLine()).toContain(openingLine);
    await click('破开乌灯客的劫阵');
    expect(vi.mocked(save).mock.lastCall![0].crossing?.moves).toEqual([]);
    expect(document.querySelector('.crossing-duel')?.textContent).toContain('摄魂乌灯');
    await click('自动斗法');
    const saved = vi.mocked(save).mock.lastCall![0];
    expect(saved.journey.encounters[place]?.outcome).toBe(verdict);
    expect(saved.month).toBe(state.month + 1);
    expect(document.querySelector('.battle-settlement')).toBeNull();
    expect(document.querySelector('.family-field[data-decision] .blocking-traveler')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(700);
    const result = document.querySelector('.battle-settlement');
    expect(result?.textContent).toContain('斗法');
    expect(result?.textContent).toContain('经过 1 月');
    expect(document.querySelector(`[data-family-site="${place}"]`)).not.toBeNull();
    expect(document.querySelector(`[data-family-site="${place}"]`)?.getAttribute('data-step')).toBe('1');
    await vi.advanceTimersByTimeAsync(8000);
    expect(document.querySelector('.battle-settlement')).toBe(result);
    await click('回到现场');
    expect(document.querySelector(`[data-family-site="${place}"]`)).not.toBeNull();
    expect(document.querySelector(`[data-family-site="${place}"]`)?.getAttribute('data-step')).toBe(verdict === 'win' ? '2' : '1');
    if (verdict === 'loss') expect(siteLine()).toContain('你上回退得倒快');
    expect(save).toHaveBeenCalledTimes(2);
  },
);
it("foundation ranking shows actual reward after save, returns to its group and retains the receipt", async () => {
  const { journeyCheckpoint, journeyPlayer } =
    await import("../tools/foundation-journey-checkpoint");
  const { moves } = await import("../src/expedition/content");
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "battle", battle: "rank1" });
  const { findCombatRoute } = await import("../tools/foundation-tactics-audit");
  const plan = findCombatRoute(p.state)!;
  expect(plan).not.toBeNull();
  for (const move of plan.moves.slice(0, -1)) p.act({ kind: "move", move });
  const finalMove = plan.moves.at(-1)!;
  expect(p.state.foundationJourney.duel).not.toBeNull();
  const before = p.state.stones;
  await mount(p.state);
  await click(moves[finalMove]);
  expect(document.querySelector(".feedback-layer")).toBeNull();
  expect(document.querySelector(".combat-field")).not.toBeNull();
  await vi.advanceTimersByTimeAsync(1100);
  const result = document.querySelector('.battle-settlement')?.textContent;
  expect(result).toContain("筑基试剑榜 · 第三十名");
  expect(result).toContain("灵石");
  expect(result).toContain("未入榜 → 第三十");
  expect(result).toContain("周雁回");
  const saved = vi.mocked(save).mock.calls.at(-1)![0];
  expect(saved.stones).toBe(before + 160);
  expect(saved.foundationJourney.board.wins).toEqual(["rank1"]);
  await click("回到试剑榜");
  await vi.advanceTimersByTimeAsync(1100);
  expect(text()).toContain("听松试剑榜 · 筑基组");
  expect(text()).toContain("奖励已入袋");
  await click("金丹组");
  expect(text()).toContain("金丹组另设于诸宗会");
  await click("筑基组");
  expect(text()).toContain("首胜灵石 +160");
  expect(text()).toContain("已获胜");
  expect(save).toHaveBeenCalledTimes(1);
});

it("combat numbers wait for persistence and a failed save produces no result animation", async () => {
  const { journeyCheckpoint, journeyPlayer } =
    await import("../tools/foundation-journey-checkpoint");
  const { moves } = await import("../src/expedition/content");
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "battle", battle: "rank1" });
  const hp = p.state.foundationJourney.duel!.hp;
  await mount(p.state);
  let reject!: (reason: Error) => void;
  vi.mocked(save).mockImplementationOnce(
    () =>
      new Promise<void>((_, fail) => {
        reject = fail;
      }),
  );
  await click(moves.guard);
  expect(document.querySelector(".combat-summary")).toBeNull();
  expect(document.querySelector(".combat-float")).toBeNull();
  expect(
    document
      .querySelector('[aria-label="你的气势"]')
      ?.getAttribute("aria-valuenow"),
  ).toBe(String(hp));
  reject(new Error("模拟保存失败"));
  await flush();
  expect(document.querySelector(".combat-summary")).toBeNull();
  expect(document.querySelector(".combat-float")).toBeNull();
  let resolve!: () => void;
  vi.mocked(save).mockImplementationOnce(
    () =>
      new Promise<void>((done) => {
        resolve = done;
      }),
  );
  await click(moves.guard);
  expect(document.querySelector(".combat-summary")).toBeNull();
  resolve();
  await flush();
  expect(document.querySelector(".combat-summary")?.textContent).toContain(
    "第 1 合",
  );
  expect(
    document
      .querySelector('[aria-label="你的气势"]')
      ?.getAttribute("aria-valuenow"),
  ).toBe(
    String(vi.mocked(save).mock.calls.at(-1)![0].foundationJourney.duel!.hp),
  );
  expect(save).toHaveBeenCalledTimes(2);
});

it("临海静修处只自动展开首次普通多月闭关，会期来信仍突出展示", async () => {
  const initial = migrateSave(JSON.parse(readFileSync(
    "docs/growth-normal-play-20261116/normal-save-month1857.json", "utf8",
  )));
  vi.mocked(load).mockResolvedValue({ state: initial, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
  await click("临海静修处");
  document.querySelector<HTMLElement>(".retreat-plan summary")!.click();
  const pace = document.querySelector<HTMLSelectElement>('[aria-label="闭关时长"]')!;
  const setPace = async (value: string) => {
    pace.value = value;
    pace.dispatchEvent(new Event("change"));
    await flush();
  };

  await setPace("short");
  await click("开始闭关");
  expect(document.querySelector(".feedback-layer .retreat-stage")).not.toBeNull();
  const retreatFeedback = document.querySelector(".action-feedback.expanded");
  expect(retreatFeedback?.querySelector(".receipt-confirmation")).toBeNull();
  await click("跳过演出");
  await click("知晓结果");
  await click("开始闭关");
  const dock = document.querySelector(".receipt-dock");
  expect(dock?.textContent).toContain("本次用时 12 个月");
  expect(dock?.textContent).toContain("金丹修行");
  expect(document.querySelector(".feedback-layer")).toBeNull();

  await setPace("regular");
  await click("开始闭关");
  await click("跳过演出");
  const result = document.querySelector(".feedback-layer");
  expect(result?.textContent).toContain("本次用时 17 个月");
  expect(result?.textContent).toContain("313 → 321");
  expect(result?.querySelector(".receipt-next")?.textContent).toContain("顾沧遥来信");
  const confirmation = result?.querySelector(".action-feedback.expanded > .receipt-confirmation button");
  expect(confirmation?.textContent).toContain("知晓结果 · 继续");
  expect(result?.querySelector(".receipt-body")?.contains(confirmation ?? null)).toBe(false);
  expect(save).toHaveBeenCalledTimes(3);
  expect(vi.mocked(save).mock.lastCall![0].month).toBe(1898);
});
