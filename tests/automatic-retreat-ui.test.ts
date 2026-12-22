// @vitest-environment happy-dom
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "../src/App.vue";
import { createCultivator } from "../tools/cultivator-fixture";
import { load, save } from "../src/save";
import { formatStones } from '../src/economy';

vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
let app: VueApp;
let startMonth: number;
const flush = async () => { for (let i = 0; i < 10; i++) await nextTick(); };
async function click(label: string) {
  const button = [...document.querySelectorAll("button")].find(b => b.textContent?.includes(label));
  expect(button, label).toBeTruthy(); button!.click(); await flush();
}
beforeEach(async () => {
  vi.useFakeTimers(); localStorage.clear(); vi.mocked(save).mockReset().mockResolvedValue();
  const state = createCultivator("闭关复现", "wood", 42);
  state.adventure.step = "done"; state.journey.learning.book = true;
  state.story.stage = "resolved"; state.story.choice = "self";
  state.realm = 1; state.limit = 2400; startMonth = state.month;
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia()); app.mount(document.body.appendChild(document.createElement("div")));
  await flush(); await click("继续游戏"); await click("洞府修行"); await click("蒲团 · 打坐修行");
});
afterEach(() => { app?.unmount(); document.body.innerHTML = ""; vi.useRealTimers(); });

it.each(["查看主修功法", "就地研修听松剑经"])("小周天前修为已满仍能研读，再%s", async (choice) => {
  app.unmount();
  document.body.innerHTML = "";
  const state = createCultivator("静台听风", "wood", 42);
  state.qiJourney.cultivation.middle = false;
  state.adventure.step = "done";
  state.story.stage = "resolved";
  state.story.choice = "self";
  state.journey.learning.book = true;
  state.journey.main = "blade";
  state.journey.known.push("blade");
  state.qi = 119;
  state.study = 1;
  state.stones = 30;
  state.herbs = 6;
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
  await click("洞府修行");
  await click("蒲团 · 打坐修行");
  const footer = document.querySelector<HTMLElement>(".cultivation-panel-footer")!;
  expect(footer.style.display).toBe("none");
  expect(document.querySelector('[aria-label="闭关时长"]')).toBeNull();
  await click("案几 · 修行与杂务");
  expect(footer.style.display).not.toBe("none");
  await click("蒲团 · 打坐修行");
  expect(save).not.toHaveBeenCalled();
  await click("研读 1 月");
  await vi.advanceTimersByTimeAsync(3800);
  await flush();
  expect(vi.mocked(save).mock.calls.at(-1)![0]).toMatchObject({ month: state.month + 1, study: 3, qi: 119 });
  const studied = vi.mocked(save).mock.calls.at(-1)![0];
  await click(choice);
  if (choice === "查看主修功法") {
    expect(save).toHaveBeenCalledTimes(1);
    return;
  }
  expect(save).toHaveBeenCalledTimes(2);
  expect(vi.mocked(save).mock.calls.at(-1)![0]).toMatchObject({
    month: studied.month, stones: studied.stones - 12, herbs: studied.herbs - 2,
  });
  expect(document.querySelector(".cultivation-panel-footer")).not.toBeNull();
  expect(document.querySelector(".train-at-mat")).toBeNull();
});

it("自动闭关两年在同一现场持续演出，累计月份，到24月停止", async () => {
  expect(document.querySelector(".retreat-start")?.textContent).toContain("闭关 2 年");
  await click("自动行动");
  const stage = document.querySelector(".cultivation-room > .retreat-stage");
  expect(stage).not.toBeNull();
  expect(stage?.classList.contains("cultivation-retreat")).toBe(true);
  expect(document.querySelector<HTMLElement>(".cultivation-panel")?.style.display).toBe("none");
  await vi.advanceTimersByTimeAsync(850); await flush();
  expect(vi.mocked(save).mock.calls.at(-1)![0].month).toBe(startMonth + 1);
  expect(stage?.querySelector(".retreat-clock strong")?.textContent).toBe("1个月");
  expect(stage?.querySelector(".character-sprite")?.getAttribute("data-pose")).toBe("meditate");
  expect(document.querySelector('.practice-outcome')).toBeNull();
  await vi.advanceTimersByTimeAsync(19_000); await flush();
  expect(document.querySelector(".cultivation-room > .retreat-stage")).toBe(stage);
  expect(stage?.querySelector(".retreat-clock strong")?.textContent).toBe("2年");
  expect(document.querySelector('.practice-outcome')?.textContent).toContain('2年');
  expect(document.querySelector('.receipt-dock')).toBeNull();
  expect(vi.mocked(save).mock.calls.at(-1)![0].month).toBe(startMonth + 24);
  expect(document.querySelector(".cultivation-pause")).toBeNull();
  expect(stage?.querySelector(".character-sprite")?.getAttribute("data-pose")).toBe("awaken");
  await vi.advanceTimersByTimeAsync(3000);
  expect(save).toHaveBeenCalledTimes(24);
});

it("选择短修后自动只走六个月，暂停不会额外结算", async () => {
  const select = document.querySelector<HTMLSelectElement>('[aria-label="闭关时长"]')!;
  select.value = "short"; select.dispatchEvent(new Event("change")); await flush();
  await click("自动行动"); await vi.advanceTimersByTimeAsync(5000); await flush();
  expect(save).toHaveBeenCalledTimes(6);
  expect(document.querySelector(".retreat-clock strong")?.textContent).toBe("6个月");
  await click("蒲团 · 打坐修行"); await click("自动行动");
  await vi.advanceTimersByTimeAsync(850); await flush();
  await click("暂停当前修行"); const calls = vi.mocked(save).mock.calls.length;
  await vi.advanceTimersByTimeAsync(3000);
  expect(save).toHaveBeenCalledTimes(calls);
});

it("保存未完成或失败时，现场年月不提前增加", async () => {
  let reject!: (error: Error) => void;
  vi.mocked(save).mockImplementation(() => new Promise((_, no) => { reject = no; }));
  await click("自动行动"); await vi.advanceTimersByTimeAsync(850); await flush();
  expect(document.querySelector(".retreat-clock strong")?.textContent).toBe("0个月");
  reject(new Error("写入失败")); await flush();
  expect(document.querySelector(".retreat-clock strong")?.textContent).toBe("0个月");
  expect(document.querySelector(".cultivation-pause")).toBeNull();
  expect(document.querySelector('.practice-outcome')).toBeNull();
});

it.each(['疏引地脉','采药','凝神','研读','历练'])('%s 在动画主画面显示持久结算且不弹出角落回执',async label=>{
  if(['采药','历练'].includes(label)) {
    app.unmount(); document.body.innerHTML='';
    const state=structuredClone((await vi.mocked(load)())!.state!);
    state.journey.known.push(label==='采药'?'herb':'blade');
    vi.mocked(load).mockResolvedValue({state,recovered:false});
    app=createApp(App).use(createPinia()); app.mount(document.body.appendChild(document.createElement('div')));
    await flush(); await click('继续游戏'); await click('洞府修行');
  }
  await click('案几 · 修行与杂务');
  const option=[...document.querySelectorAll<HTMLButtonElement>('.activity-grid button')].find(b=>b.textContent?.includes(label))!;
  expect(option.disabled).toBe(false); option.click(); await flush();
  await click('行动一月');
  expect(document.querySelector('.practice-outcome')).toBeNull();
  await vi.advanceTimersByTimeAsync(3500); await flush();
  expect(document.querySelector('.practice-outcome')).toBeNull();
  await vi.advanceTimersByTimeAsync(200); await flush();
  expect(document.querySelector('.practice-outcome h3')?.textContent).toContain(label);
  expect(document.querySelector('.practice-outcome')?.textContent).toContain('1个月');
  expect(document.querySelector('.receipt-dock')).toBeNull();
  await vi.advanceTimersByTimeAsync(9000); await flush();
  expect(document.querySelector('.practice-outcome')).not.toBeNull();
  expect(save).toHaveBeenCalledTimes(1);
});

it('自动疏引地脉累计本轮所得，暂停保留结果，下轮重新起算',async()=>{
  await click('案几 · 修行与杂务');
  const work=[...document.querySelectorAll<HTMLButtonElement>('.activity-grid button')].find(b=>b.textContent?.includes('疏引地脉'))!;
  work.click(); await flush(); await click('自动行动');
  await vi.advanceTimersByTimeAsync(2500); await flush();
  expect(document.querySelector('.practice-outcome')).toBeNull();
  await click('暂停当前修行');
  await vi.advanceTimersByTimeAsync(3600); await flush();
  expect(save).toHaveBeenCalledTimes(3);
  expect(document.querySelector('.practice-outcome')?.textContent).toContain('3个月');
  const saved=vi.mocked(save).mock.calls.at(-1)![0];
  const original=(await vi.mocked(load)())!.state!;
  expect(document.querySelector('.practice-outcome-changes')?.textContent).toContain(`+${formatStones(saved.stones-original.stones)}`);
  await click('案几 · 修行与杂务'); await click('自动行动');
  await vi.advanceTimersByTimeAsync(850); await flush(); await click('暂停当前修行');
  await vi.advanceTimersByTimeAsync(3600); await flush();
  expect(document.querySelector('.practice-outcome')?.textContent).toContain('1个月');
});

it("实际养伤在保存后展示调息动作和真实伤势变化", async () => {
  app.unmount(); document.body.innerHTML = "";
  const loaded = await vi.mocked(load)();
  const state = structuredClone(loaded!.state!); state.injury = 2;
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia()); app.mount(document.body.appendChild(document.createElement("div")));
  await flush(); await click("继续游戏"); await click("洞府修行"); await click("案几 · 修行与杂务");
  const rest = [...document.querySelectorAll<HTMLButtonElement>(".activity-grid button")].find(b => b.textContent?.includes("养伤"))!;
  rest.click(); await flush(); await click("行动一月");
  expect(vi.mocked(save).mock.calls.at(-1)![0].injury).toBe(1);
  expect(document.querySelector(".practice-stage")?.getAttribute("data-playing")).toBe("true");
  expect(document.querySelector(".practice-outcome")).toBeNull();
  expect(document.querySelector('.receipt-dock')).toBeNull();
  await vi.advanceTimersByTimeAsync(1300);
  expect(document.querySelector(".practice-beat")?.textContent).toContain("平复气血");
  expect(save).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(8000); await flush();
  expect(document.querySelector('.practice-outcome')?.textContent).toContain('2 → 1');
  await click('案几 · 修行与杂务');
  const work=[...document.querySelectorAll<HTMLButtonElement>('.activity-grid button')].find(b=>b.textContent?.includes('疏引地脉'))!;
  work.click(); await flush();
  expect(document.querySelector('.practice-outcome')).toBeNull();
});

it("自动闭关跨小境界后暂停并展示晋升，演出不额外结算", async () => {
  app.unmount(); document.body.innerHTML = "";
  const loaded = await vi.mocked(load)();
  const state = structuredClone(loaded!.state!);
  state.foundationJourney.cultivation = 199;
  state.foundationJourney.won.push('application');
  state.cultivationRemainder = 239;
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia()); app.mount(document.body.appendChild(document.createElement('div')));
  await flush(); await click('继续游戏'); await click('洞府修行'); await click('蒲团 · 打坐修行');
  await click('自动行动'); await vi.advanceTimersByTimeAsync(850); await flush();
  expect(document.querySelector('.advancement-heading')?.textContent).toContain('筑基前期');
  expect(save).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(5000); await flush();
  expect(save).toHaveBeenCalledTimes(1);
  expect(document.querySelector('.advancement-heading')?.textContent).toContain('筑基中期');
  expect(document.querySelector('.action-feedback.playing')).toBeNull();
});

it('单次闭关在收功后才显示结算', async () => {
  await click('开始闭关');
  expect(save).toHaveBeenCalledTimes(1);
  expect(document.querySelector('.practice-outcome')).toBeNull();
  await vi.advanceTimersByTimeAsync(3900); await flush();
  expect(document.querySelector('.practice-outcome')).toBeNull();
  await vi.advanceTimersByTimeAsync(400); await flush();
  expect(document.querySelector('.retreat-stage .character-sprite')?.getAttribute('data-pose')).toBe('awaken');
  expect(document.querySelector('.practice-outcome')?.textContent).toContain('2年');
  expect(save).toHaveBeenCalledTimes(1);
});


it("在首屏组织闭关报价与动作，重开蒲团时回到顶部", async () => {
  const retreat = document.querySelector(".retreat-start")!;
  const details = document.querySelector('.cultivation-outlook summary')!;
  expect(retreat.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  const pane = document.querySelector<HTMLElement>(".cultivation-panel-body")!;
  pane.scrollTop = 180;
  await click("蒲团 · 打坐修行");
  await click("蒲团 · 打坐修行");
  expect(pane.scrollTop).toBe(0);
});

it("从伤势打开案几直接选养伤，跳到所得不会多过一月，痊愈后收起续做", async () => {
  app.unmount();
  document.body.innerHTML = "";
  const state = structuredClone((await load()).state!);
  state.injury = 2;
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
  await click("洞府修行");
  await click("查看调养");
  expect(document.querySelector('.activity-grid [aria-pressed="true"]')?.textContent).toContain("养伤");
  expect(document.querySelector(".practice-stage")?.getAttribute("data-activity")).toBe("rest");
  expect(document.querySelector(".chores-main .injury-impact.compact")).not.toBeNull();
  expect(document.querySelector(".cultivation-panel-body .facility-actions")).toBeNull();
  expect(document.querySelector(".cultivation-panel > .facility-actions")?.textContent).toContain("修行安排");
  await click("伤势与说明");
  expect(document.querySelector<HTMLElement>(".activity-grid")?.style.display).toBe("none");
  await click("返回选择");
  expect(document.querySelector<HTMLElement>(".activity-grid")?.style.display).not.toBe("none");
  expect(save).not.toHaveBeenCalled();
  await click("行动一月");
  await click("查看所得");
  expect(document.querySelector(".practice-outcome")?.textContent).toContain("2 → 1");
  expect(save).toHaveBeenCalledTimes(1);
  await click("再养伤一月");
  await click("查看所得");
  expect(document.querySelector(".practice-outcome")?.textContent).toContain("1 → 0");
  expect(document.querySelector(".practice-again")?.textContent).not.toContain("再养伤一月");
  await vi.advanceTimersByTimeAsync(5000);
  expect(save).toHaveBeenCalledTimes(2);
  expect(vi.mocked(save).mock.calls.at(-1)![0].month).toBe(startMonth + 2);
  await click("另选修行");
  expect(document.querySelectorAll(".activity-grid button")).toHaveLength(7);
  expect(document.querySelector(".activity-grid")?.textContent).not.toContain("修为 +0");
});

it("减少动态时直接呈现实际所得，切换杂务只预览", async () => {
  app.unmount();
  document.body.innerHTML = "";
  const media = window.matchMedia.bind(window);
  const spy = vi.spyOn(window, "matchMedia").mockImplementation(query => {
    const m = media(query);
    if (query.includes("prefers-reduced-motion")) Object.defineProperty(m, "matches", { value: true });
    return m;
  });
  try {
    app = createApp(App).use(createPinia());
    app.mount(document.body.appendChild(document.createElement("div")));
    await flush();
    await click("继续游戏");
    await click("洞府修行");
    await click("案几 · 修行与杂务");
    await click("疏引地脉");
    await click("行动一月");
    expect(document.querySelector(".practice-skip")).toBeNull();
    expect(document.querySelector(".practice-time")?.textContent).toContain("此番已过1个月");
    expect(document.querySelector(".practice-outcome h3")?.textContent).toContain("疏引地脉");
    await click("另选修行");
    document.querySelectorAll<HTMLButtonElement>(".activity-grid button")[2]!.click();
    await flush();
    expect(document.querySelector(".practice-time")?.textContent).not.toContain("此番已过");
    expect(save).toHaveBeenCalledTimes(1);
  } finally {
    spy.mockRestore();
  }
});

it("已读的听息石求助仍在闭关和自动行动前提示，取消后不消耗月份", async () => {
  app.unmount();
  document.body.innerHTML = "";
  const state = createCultivator("托石", "wood", 97);
  state.adventure.step = "done";
  state.journey.learning.book = true;
  state.qi = 130;
  state.month = 92;
  state.age += state.month;
  state.memories.letter = true;
  state.memories.visit = true;
  state.story.stage = "waiting";
  state.story.deadline = 120;
  state.correspondence.letters.push({
    id: "stone:ask", received: 78, expires: 96, title: "托石", body: "见信速回。",
    read: true, followed: false, reliability: "personal", response: "none",
    sender: "温蘅", destination: "story", kind: "request"
  });
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
  await click("洞府修行");
  await click("打坐修行");
  const calls = vi.mocked(save).mock.calls.length;
  await click("开始闭关");
  expect(document.querySelector('[data-panel="expiry"]')?.textContent).toContain("余4月");
  await click("暂缓，另作安排");
  await click("自动行动");
  await vi.advanceTimersByTimeAsync(1000);
  expect(vi.mocked(save)).toHaveBeenCalledTimes(calls);
  expect(document.querySelector('[data-panel="expiry"]')).toBeTruthy();
  await click("照常继续");
  await vi.advanceTimersByTimeAsync(4100);
  expect(document.querySelector('[data-panel="expiry"]')).toBeNull();
  expect(vi.mocked(save).mock.calls.at(-1)?.[0]?.month).toBeGreaterThanOrEqual(96);
});

it("长春诀三年闭关会错过采药，先看泉底回流不推进年月且仍能采药", async () => {
  app.unmount();
  document.body.innerHTML = "";
  const state = createCultivator("留春", "wood", 97);
  state.adventure.step = "done";
  state.journey.learning.book = true;
  state.journey.main = "spring";
  state.story.stage = "resolved";
  state.story.choice = "self";
  state.qi = 255;
  state.qiJourney.gates = 2;
  state.month = 131;
  state.age += state.month;
  state.fieldPractice = { qi: {form:"spring",opened:state.month,progress:0} };
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement("div")));
  await flush();
  await click("继续游戏");
  await click("洞府修行");
  await click("打坐修行");
  const calls = vi.mocked(save).mock.calls.length;
  await click("开始闭关");
  expect(document.querySelector('[data-panel="expiry"]')?.textContent).toContain("最多可用 33 个月");
  await click("先看泉底回流");
  expect(document.querySelector('[data-panel="expiry"]')).toBeNull();
  expect(document.querySelector(".field-ledger")?.textContent).toContain("采药满三月");
  expect(vi.mocked(save)).toHaveBeenCalledTimes(calls);
  await click("采药培根");
  expect(document.querySelector('[data-panel="expiry"]')).toBeNull();
  expect(vi.mocked(save).mock.calls.at(-1)?.[0]?.month).toBe(134);
});
