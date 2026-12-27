// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";
import { load, save } from "../src/save";
import { expeditionSession } from "../tools/expedition-simulation";
import type { State } from "../src/core";
import { workshopQuote } from "../src/workshop/rules";
vi.mock("../src/audio", async (original) => ({
  ...(await original<typeof import("../src/audio")>()),
  createSoundscape: () => ({
    cue: vi.fn(), stopCue: vi.fn(),
    settings: vi.fn(),
    scene: vi.fn(),
    hidden: vi.fn(),
    duck: vi.fn(),
    stopChannel: vi.fn(),
    dispose: vi.fn(),
    unlock: vi.fn(async () => true),
  }),
}));
vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
let app: VueApp;
async function flush() {
  for (let i = 0; i < 10; i++) await nextTick();
}
function button(label: string, scope: ParentNode = document) {
  const found = [...scope.querySelectorAll("button")].find((b) =>
    b.textContent?.includes(label),
  );
  if (!found) throw new Error(`Missing ${label}`);
  return found;
}
async function openPreparation() {
  button("丹炉 · 突破筹备").click();
  await flush();
  const panel = document.querySelector<HTMLElement>('[aria-label="突破与固本准备"]')!;
  expect(panel.style.display).not.toBe("none");
  return panel;
}
async function openRelicDetails(panel: HTMLElement) {
  const summary = [...panel.querySelectorAll("summary")].find(item => item.textContent?.includes("查看青石遗府与取药"))!;
  summary.click();
  await flush();
  const details = summary.closest("details")!;
  expect(details.open).toBe(true);
  return details.querySelector<HTMLElement>('[aria-label="筑基机缘"]')!;
}
async function mount(s: State) {
  vi.mocked(load).mockResolvedValue({ state: s, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  button("继续游戏").click();
  await flush();
  button("洞府修行").click();
  await flush();
  button("案几 · 修行与杂务").click();
  await flush();
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  vi.mocked(save).mockResolvedValue();
});
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.useRealTimers();
});
it("stops at full qi, links to the actual breakthrough preview and resumes no hidden ticks", async () => {
  const s = expeditionSession().state;
  // 药车短差把日历推到月三：这份样例专测修行界面，先把渡口初逢放到已相识。
  s.story.stage = "waiting";
  s.story.luchi = "companion";
  s.story.trust = 1;
  s.qiJourney.cultivation.middle=true;
  s.qi = 359;
  s.cultivationRemainder = 239; // 下一月跨过整点，自动行动须立即停。
  s.qiJourney.gates = 2;
  await mount(s);
  button("自动行动").click();
  await vi.advanceTimersByTimeAsync(800);
  await flush();
  expect(
    document.querySelector('[aria-label="修行暂停原因"]')?.textContent,
  ).toContain("修为已满");
  const calls = vi.mocked(save).mock.calls.length;
  await vi.advanceTimersByTimeAsync(2400);
  expect(vi.mocked(save).mock.calls.length).toBe(calls);
  expect(document.querySelector('.advancement-heading')?.textContent).toContain('炼气圆满');
  button('跳过演出').click(); await flush();
  // The full-qi advancement now presents a receipt before returning to preparation.
  button("收功起身").click();
  await flush();
  button("查看突破把握").click();
  await flush();
  expect(document.querySelector('[aria-label="突破操作区"]')).not.toBeNull();
  expect(document.querySelector(".preparation-values")?.textContent).toContain(
    "各项单独对照",
  );
});
it("keeps ordinary work usable when qi was already full", async () => {
  const s = expeditionSession().state;
  s.story.stage = "waiting";
  s.story.luchi = "companion";
  s.story.trust = 1;
  s.qiJourney.cultivation.middle=true;
  s.qi = 360;
  s.qiJourney.gates = 2;
  await mount(s);
  button("劳作").click();
  await flush();
  button("自动行动").click();
  await vi.advanceTimersByTimeAsync(800);
  await flush();
  expect(document.querySelector('[aria-label="修行暂停原因"]')).toBeNull();
  expect(button("暂停")).toBeDefined();
});
it("pauses a queue on its next unavailable task without spending an extra month", async () => {
  const p = expeditionSession();
  p.prepare();
  const s = p.state;
  s.journey.queue = [
    { action: "work", remaining: 1 },
    { action: "refine", remaining: 1 },
  ];
  s.herbs = 0;
  await mount(s);
  button("修行安排").click();
  await flush();
  button("执行安排").click();
  await flush();
  await vi.advanceTimersByTimeAsync(800);
  await flush();
  expect(
    document.querySelector('[aria-label="修行暂停原因"]')?.textContent,
  ).toContain("缺少玉髓芝");
  const saved = vi.mocked(save).mock.calls.at(-1)![0];
  expect(saved.month).toBe(s.month + 1);
  const count = vi.mocked(save).mock.calls.length;
  await vi.advanceTimersByTimeAsync(2400);
  expect(vi.mocked(save).mock.calls.length).toBe(count);
  button("调整修行安排").click();
  await flush();
  expect(document.body.textContent).toContain("剩余 1 次");
});
it("does not announce a successful milestone if persistence fails", async () => {
  const s = expeditionSession().state;
  s.qiJourney.cultivation.middle=true;
  s.qi = 359;
  s.qiJourney.gates = 2;
  await mount(s);
  vi.mocked(save).mockRejectedValue(new Error("test storage unavailable"));
  button("自动行动").click();
  await vi.advanceTimersByTimeAsync(800);
  await flush();
  expect(document.querySelector('[aria-label="修行暂停原因"]')).toBeNull();
  expect(document.body.textContent).toContain("test storage unavailable");
});

it("explains the mandatory relic pill and blocks breakthrough without it", async () => {
  const s = expeditionSession().state;
  s.qiJourney.cultivation.middle=true;
  s.qi = 360;
  s.qiJourney.gates = 2;
  s.pills = 0;
  await mount(s);
  button("丹炉 · 突破筹备").click();
  await flush();
  button("叩问天关").click();
  await flush();
  const panel = document.querySelector('[aria-label="突破操作区"]')!;
  expect(panel.textContent).toContain("筑基必需一枚筑基丹");
  expect(panel.querySelector('input[type="checkbox"]')).toBeNull();
  expect(button("凝神，开始三段行功").disabled).toBe(true);
  button("凝神，开始三段行功").click();
  await flush();
  expect(save).not.toHaveBeenCalled();
});

it.each([
  { pills: 0, protectedPulse: false, chance: 95 },
  { pills: 1, protectedPulse: false, chance: 95 },
  { pills: 2, protectedPulse: true, chance: 100 },
])("筑基确认区分持丹 $pills 枚时的预估和实际准备，按本次上限 $chance% 展示", async ({ pills, protectedPulse, chance }) => {
  const s = expeditionSession().state;
  s.qiJourney.cultivation.middle = true;
  s.qiJourney.gates = 2;
  s.qi = 360;
  s.foundation = 24;
  s.mastery = 12;
  s.injury = 0;
  s.story.stage = "resolved";
  s.story.choice = "gift";
  s.story.luchi = "foundation";
  s.pills = pills;
  if (protectedPulse) s.fieldPractice = { qi: { form: "spring", opened: s.month, progress: 12, choice: "seek" } };
  await mount(s);
  await openPreparation();
  button("叩问天关").click();
  await flush();
  const panel = document.querySelector('[aria-label="突破操作区"]')!;
  const odds = panel.querySelector(".foundation-odds")!;
  expect(odds.textContent).toContain(pills ? "当前突破成功率" : "服丹后预计成功率");
  expect(odds.textContent).toContain(pills ? "持有 " + pills + " 枚" : "缺少筑基丹");
  expect(odds.textContent).toContain(pills ? "已计入筑基丹" : "暂不能叩关");
  expect(odds.querySelector(".probability")?.textContent).toBe(chance + "%");
  expect(panel.querySelector(".break-details")?.textContent).toContain(pills ? "筑基丹 +20%" : "筑基丹（预计） +20%");
  expect(panel.querySelector(".break-details")?.textContent).toContain("上限 " + chance + "%");
  expect(panel.querySelector(".preparation-values")?.textContent).not.toContain("筑基丹是叩关必需品：不再提高");
  if (protectedPulse) expect(panel.querySelector(".preparation-values")?.textContent).not.toContain("95%");
  expect(button("凝神，开始三段行功").disabled).toBe(!pills);
  expect(save).not.toHaveBeenCalled();
});

it("offers a sword cultivator the earned recipe, with material costs and real command", async () => {
  const s = expeditionSession(42, "sword").state;
  s.qiJourney.cultivation.middle=true;
  s.qiJourney.gates = 2;
  s.story.stage = "resolved";
  s.story.choice = "gift";
  s.story.luchi = "foundation";
  s.pills = 0;
  s.herbs = 6;
  s.stones = 30;s.study=4;s.sense=8;s.qiJourney.cultivation.roots=1;
  await mount(s);
  const preparation = await openPreparation();
  const relic = await openRelicDetails(preparation);
  expect(relic.textContent).toContain("剑修也可依方炼制");
  const quote = workshopQuote(s, { product: "foundation", method: "craft" });
  const craft = button("炼筑基丹 · 六月温养后亲手掌火", preparation);
  expect(craft.disabled).toBe(false);
  expect(craft.textContent).toContain("玉髓芝 1 株");
  expect(craft.textContent).toContain(quote.cost);
  expect(craft.textContent).not.toContain("筑基丹 +1");
  craft.click();
  await flush();
  expect(save).toHaveBeenCalledTimes(1);
  const saved = vi.mocked(save).mock.lastCall![0];
  expect(saved).toMatchObject({ month: s.month + quote.months, stones: s.stones - quote.stones, herbs: s.herbs - quote.herbs, pills: 0 });
  expect(saved.qiJourney.cultivation).toMatchObject({ roots: 0, work: { kind: "alchemy", turn: 0 } });
});

it("foundation preparation submits a bounded command and persists only to the next story beat", async () => {
  const s = expeditionSession().state;
  s.qiJourney.cultivation.middle=true;
  s.month = 118;
  s.age = 310;
  s.qi = 180;
  s.sense = 8;
  s.story.stage = "waiting";
  s.story.choice = "none";
  s.story.luchi = "companion";
  s.memories.letter = s.memories.visit = true;
  s.pending = null;
  await mount(s);
  const relic = await openRelicDetails(await openPreparation());
  expect(relic.textContent).toContain("破阵手段已具备");
  const wait = button("边劳作边候约", relic);
  expect(wait.textContent).toContain("最多 2 月");
  wait.click();
  await flush();
  const saved = vi.mocked(save).mock.calls.at(-1)![0];
  expect(saved.month).toBe(120);
  expect(saved.pending?.kind).toBe("departure");
  expect(saved.story.choice).toBe("none");
  const count = vi.mocked(save).mock.calls.length;
  await vi.advanceTimersByTimeAsync(6000);
  expect(vi.mocked(save).mock.calls.length).toBe(count);
});

it.each([36, 120])("foundation retreat confirms crossing the month %s appointment and cancelling preserves the save", async deadline => {
  const s = expeditionSession().state;
  s.qiJourney.cultivation.middle=true;
  s.story.deadline = deadline;
  s.month = deadline - 6;
  s.age = 192 + s.month;
  s.qi = 350;
  s.foundation = 0;
  s.story.stage = "waiting";
  s.story.choice = "none";
  s.story.luchi = "companion";
  s.pending = null;
  s.memories.letter = s.memories.visit = true;
  await mount(s);
  button("闭关固本", await openPreparation()).click();
  await flush();
  expect(save).not.toHaveBeenCalled();
  const dialog = document.querySelector('[role="dialog"]')!;
  expect(dialog.textContent).toContain(`第 ${deadline} 月`);
  expect(dialog.textContent).toContain("陆迟会独行");
  expect(button("仍然闭关", dialog).disabled).toBe(false);
  button("暂不闭关 · 保留约定", dialog).click();
  await flush();
  expect(save).not.toHaveBeenCalled();
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  button("闭关固本").click();
  await flush();
  button("仍然闭关").click();
  await flush();
  expect(save).toHaveBeenCalledTimes(1);
  expect(vi.mocked(save).mock.lastCall![0]).toMatchObject({ month: deadline, stones: s.stones - 8, story: { choice: "missed" } });
});

it("quotes and settles safe foundation retreat without a false warning on a month 120 appointment", async () => {
  const s = expeditionSession().state;
  s.qiJourney.cultivation.middle = true;
  s.month = 113;
  s.age = 192 + s.month;
  s.qi = 200;
  s.foundation = 3;
  s.story.stage = "waiting";
  s.story.luchi = "companion";
  s.pending = null;
  s.memories.letter = s.memories.visit = true;
  expect(s.story.deadline).toBe(120);
  await mount(s);
  const retreat = button("闭关固本", await openPreparation());
  expect(retreat.disabled).toBe(false);
  const quote = retreat.textContent;
  retreat.click();
  await flush();
  expect(document.querySelector("[data-panel='retreat']")).toBeNull();
  expect(save).toHaveBeenCalledTimes(1);
  const saved = vi.mocked(save).mock.lastCall![0];
  expect(quote).toContain("灵石 −8 / 根基 +6 / 修为 +12");
  expect(saved).toMatchObject({ month: 119, stones: s.stones - 8, foundation: 9, qi: 212, story: { stage: "waiting", deadline: 120 }, pending: null });
});

it("learning swordplay alongside medicine shows the training injury warning", async () => {
  const s = expeditionSession().state;
  s.qiJourney.cultivation.middle=true;
  s.path = "wood";
  s.journey.known.push("blade");
  s.unlocked = ["sword"];
  s.month = 24;
  s.age = 216;
  s.qi = 180;
  s.mastery = 3;
  s.story.stage = "waiting";
  s.story.choice = "none";
  s.pending = null;
  s.journey.support = null;
  s.memories.letter = s.memories.visit = true;
  await mount(s);
  const relic = await openRelicDetails(await openPreparation());
  expect(relic.textContent).toContain("伤势 +1；当前把握净变化 -4");
  expect(relic.textContent).toContain("免费静养");
  const train = button("自行历练剑意一月", relic);
  expect(train.disabled).toBe(false);
  train.click();
  await flush();
  expect(save).toHaveBeenCalledTimes(1);
  expect(vi.mocked(save).mock.lastCall![0]).toMatchObject({ mastery: 4, injury: s.injury + 1, month: s.month + 1 });
});
