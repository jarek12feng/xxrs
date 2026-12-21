import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import { actionReceipt, type ActionReceipt } from "../src/action-feedback";
import RoadPanel from "../src/RoadPanel.vue";
import { loopDefs } from "../src/short-loop/content";
import ShortLoopBoard from "../src/short-loop/ShortLoopBoard.vue";
import { dispatch, migrateSave, type Intent, type State } from "../src/core";

const apps: ReturnType<typeof createApp>[] = [];
afterEach(() => {
  apps.splice(0).forEach((app) => app.unmount());
  vi.restoreAllMocks();
});
function market(): State {
  const s = createGame("坊市短工", "wood", 42, "insightful", "male");
  Object.assign(s.adventure, {
    step: "done",
    clue: true,
    method: "medicine",
    ready: true,
    attempts: 1,
    rescueChoice: "supplies",
  });
  s.adventure.road.stage = "market";
  s.adventure.road.thanked = true;
  s.adventure.road.met = true;
  s.adventure.road.commission = true;
  return s;
}
function mount(state: State, listens?: (intent: Intent) => void) {
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(ShortLoopBoard, {
        game: state,
        busy: false,
        onAct: listens,
      }),
  });
  app.mount(host);
  apps.push(app);
  const button = (text: string) =>
    [...host.querySelectorAll<HTMLButtonElement>("button")].find((b) =>
      b.textContent?.includes(text),
    );
  return { host, button };
}

async function hearStewardThenOpenJobs(host: HTMLElement) {
  host.querySelector<HTMLButtonElement>('[data-hotspot="work"]')!.click();
  await nextTick();
  expect(host.querySelector('.npc-speech > strong')?.textContent).toBe('坊市掌柜');
  const jobs=host.querySelector<HTMLButtonElement>('.inspector-actions > button')!;
  jobs.click();
  await nextTick();
}

it("坊市现场给出可选活计，报酬与失手门槛先于承接可见", async () => {
  const host = document.createElement("div");
  const seen: Intent[] = [];
  const app = createApp({
    render: () => h(RoadPanel, { game: market(), busy: false, onAct: (i: Intent) => seen.push(i) }),
  });
  app.mount(host);
  apps.push(app);
  const hotspot = [...host.querySelectorAll<HTMLButtonElement>("button")].find((b) =>
    b.textContent?.includes("坊市里的活计"),
  );
  expect(hotspot).toBeTruthy();
  expect(host.querySelector('[aria-label="坊市短差"]')).toBeNull();
  await hearStewardThenOpenJobs(host);
  expect(host.querySelector('[aria-label="坊市短差"]')).not.toBeNull();
  for (const title of ["代校药单", "分拣潮药", "护车到渡口"]) {
    expect(host.textContent).toContain(title);
  }
  expect(host.querySelectorAll(".loop-job")).toHaveLength(3);
  expect(host.textContent).toContain("压力到 5 即失手");
  const titles = [...host.querySelectorAll("h4")].map(heading => heading.textContent);
  expect(titles[0]).toContain("护车到渡口");
  expect(titles).toContain("分拣潮药 · 得4灵草、2灵石");
  expect(host.querySelector(".job-notes details")?.textContent).toContain("赶工每步");
  expect(host.textContent).toContain("工钱细则与差事缘由");
  expect(host.textContent).toContain("点校药单可积累心得");
  for (const job of loopDefs) expect(host.textContent).toContain(job.use);
  expect(host.textContent).not.toContain("不会把图角交给你");
  [...host.querySelectorAll<HTMLButtonElement>("button")]
    .find((b) => b.textContent?.includes("接下这桩"))!
    .click();
  await nextTick();
  expect(seen).toEqual([{ type: "shortLoop", action: "accept:cart" }]);
});

it("接下活计后按步提示选择，下一步把压力与工时摆在同一处", async () => {
  const s = dispatch(market(), {
    id: "ui-take",
    type: "shortLoop",
    action: "accept:ledger",
  });
  const seen: Intent[] = [];
  const { host, button } = mount(s, (intent) => seen.push(intent));
  expect(host.textContent).toContain("第 1 / 2 步");
  expect(host.textContent).toContain("压力 0 / 5");
  expect(host.textContent).toContain("桂枝八钱");
  expect(host.textContent).toContain("省一月 · 压力 +2");
  expect(host.textContent).toContain("垫付 灵石 1");
  expect(host.textContent).toContain("完成后得 灵石 6 下品 · 心得 +1");
  button("按前后文推断")!.click();
  await nextTick();
  expect(seen).toEqual([{ type: "shortLoop", action: "step:ledger:guess" }]);
  button("交还活计")!.click();
  await nextTick();
  expect(seen[1]).toEqual({ type: "shortLoop", action: "leave" });
});

it("疲累和接下活计时的初始压力在列表里写明", async () => {
  const s = market();
  s.shortLoops.fatigue = 2;
  s.shortLoops.fatigueAt = s.month;
  const { host } = mount(s);
  expect(host.textContent).toContain("疲累 2 / 4");
  expect(host.textContent).toContain("承接时压力 2");
});

it("原签与水损残页的失手经过在坊市现场出现，重载仍可读", () => {
  let s = market();
  for (const action of ["accept:ledger", "step:ledger:guess"] as const)
    s = dispatch(s, { type: "shortLoop", action, id: `ledger-scene-${action}` });
  expect(mount(s).host.querySelector('.loop-prompt[role="status"]')?.textContent).toContain("同日原签还压在木尺下");

  const failed = dispatch(s, { type: "shortLoop", action: "step:ledger:fill", id: "ledger-scene-failed" });
  const { host } = mount(migrateSave(JSON.parse(JSON.stringify(failed))));
  const response = host.querySelector('.loop-prompt[role="status"]');
  expect(response?.textContent).toContain("两处不同的署名");
  expect(response?.textContent).toContain("扣下了工钱签");
  expect(response?.closest("details")).toBeNull();
  expect(failed.shortLoops.completed.ledger ?? 0).toBe(0);
});

it("心得已满时不再承诺重复所得，赶工会失手时先标明", async () => {
  const s = market();
  s.study = 4;
  s.shortLoops.work = { def: "ledger", step: 0, strain: 3 };
  s.shortLoops.fatigue = 3;
  s.shortLoops.fatigueAt = s.month;
  const { host } = mount(s);
  expect(host.textContent).toContain("完成后得 灵石 6 下品 · 心得已满");
  expect(host.textContent).toContain("必失手，不发工钱");
});

it.each([3, 4])("完成药单后的现场回执显示实际所得（原有心得 %i）", (study) => {
  let s = market();
  s.study = study;
  for (const action of ["accept:ledger", "step:ledger:source", "step:ledger:omit"] as const)
    s = dispatch(s, { type: "shortLoop", action, id: `ui-study-${study}-${action}` });
  const { host } = mount(s);
  const response = host.querySelector(".scene-response");
  expect(response?.closest("details")?.open).toBe(false);
  expect(response).not.toBeNull();
  expect(response?.textContent).toContain(study === 4 ? "心得已满，本次未增加心得" : "心得 +1");
  if (study === 4) expect(response?.textContent).not.toContain("心得 +1");
});

it("暂放差事跨月后，压力显示随疲累一起回落", async () => {
  let s = dispatch(market(), {
    id: "ui-rest-take",
    type: "shortLoop",
    action: "accept:ledger",
  });
  s = dispatch(s, {
    id: "ui-rest-step",
    type: "shortLoop",
    action: "step:ledger:guess",
  });
  expect(s.shortLoops.work?.strain).toBe(2);
  s.month += 2;
  const { host } = mount(s);
  expect(host.textContent).toContain("疲累 0 / 4");
  expect(host.textContent).toContain("压力 0 / 5");
});

it("记录不完整的进行中活计仍可交还，不会卡住", async () => {
  const s = market();
  s.shortLoops.work = { def: "ledger", step: 2, strain: 0 };
  const seen: Intent[] = [];
  const { host, button } = mount(s, (intent) => seen.push(intent));
  expect(host.textContent).toContain("记录已不完整");
  const leave = button("交还活计");
  expect(leave).toBeTruthy();
  leave!.click();
  await nextTick();
  expect(seen).toEqual([{ type: "shortLoop", action: "leave" }]);
});

it("收工只回一句结果，其余经过折叠可展开", async () => {
  let s = dispatch(market(), { id: "ui-a", type: "shortLoop", action: "accept:ledger" });
  s = dispatch(s, { id: "ui-b", type: "shortLoop", action: "step:ledger:source" });
  s = dispatch(s, { id: "ui-c", type: "shortLoop", action: "step:ledger:omit" });
  const { host } = mount(s);
  const lead = host.querySelector(".response-lead");
  expect(lead?.textContent).toContain("药单誊清");
  expect(host.textContent).toContain("心得 +1");
  expect(host.textContent).toContain("灵石 ");
});


it("赶工缺资金时显示规则报价原因，且不发送命令", () => {
  const s = market();
  s.stones = 0;
  s.shortLoops.work = { def: "ledger", step: 0, strain: 0 };
  const seen: Intent[] = [];
  const {button, host} = mount(s, i => seen.push(i));
  const fast = button("按前后文推断")!;
  expect(fast.disabled).toBe(true);
  expect(fast.textContent).toContain("灵石");
  fast.click();
  expect(seen).toEqual([]);
  expect(button("对照原签")!.disabled).toBe(false);
  expect(host.textContent).toContain("已用物资不退");
});


it("不可承接的护车差事把规则原因连到自己的按钮", () => {
  const game = market();
  game.adventure.road.commission = false;
  const { host } = mount(game);
  const button = host.querySelector<HTMLButtonElement>('[aria-label="接下这桩：护车到渡口"]')!;
  expect(button.disabled).toBe(true);
  expect(button.parentElement?.querySelector("small")?.id).toBe(button.getAttribute("aria-describedby"));
  expect(button.parentElement?.textContent).toContain("先接下郁青备药的委托");
});


it("交差就地显示本步实际所得，重开面板只保留折叠历史", async () => {
  const game = shallowRef(market());
  const receipt = shallowRef<ActionReceipt | null>(null);
  const host = document.createElement("div");
  const renderBoard = () => h(ShortLoopBoard, { game: game.value, busy: false, receipt: receipt.value });
  const app = createApp(renderBoard);
  app.mount(host);
  apps.push(app);
  for (const action of ["accept:ledger", "step:ledger:source", "step:ledger:omit"] as const) {
    const before = game.value;
    const intent = { type: "shortLoop", action } as const;
    game.value = dispatch(before, { ...intent, id: action });
    receipt.value = actionReceipt(before, game.value, intent);
    expect(receipt.value?.marketBoard).toBe(true);
    await nextTick();
  }
  const result = host.querySelector(".loop-receipt");
  expect(result?.textContent).toContain("代校药单 · 交差完成");
  expect(result?.textContent).toContain("灵石 +6 下品");
  expect(result?.textContent).toContain("心得 +1");
  const reload = document.createElement("div");
  const reopened = createApp(renderBoard);
  reopened.mount(reload);
  apps.push(reopened);
  expect(reload.querySelector(".loop-receipt")).toBeNull();
  expect(reload.querySelector<HTMLDetailsElement>(".work-history")?.open).toBe(false);
});

it("剑修领到坊市工钱后可直接去看第一把灵剑", async () => {
  const game = shallowRef(market());
  game.value.journey.main = "blade";
  const receipt = shallowRef<ActionReceipt | null>(null);
  const forge = vi.fn();
  const host = document.createElement("div");
  const app = createApp(() => h(RoadPanel, { game: game.value, busy: false, receipt: receipt.value, onForge: forge }));
  app.mount(host);
  apps.push(app);
  await hearStewardThenOpenJobs(host);
  for (const action of ["accept:ledger", "step:ledger:source", "step:ledger:omit"] as const) {
    const before = game.value;
    const intent = { type: "shortLoop", action } as const;
    game.value = dispatch(before, { ...intent, id: action });
    receipt.value = actionReceipt(before, game.value, intent);
    await nextTick();
  }
  const next = [...host.querySelectorAll("button")].find(b => b.textContent?.includes("去炉房看听松灵剑"));
  expect(next).toBeDefined();
  next!.click();
  expect(forge).toHaveBeenCalledOnce();
});

it("短差收起不交还，读档后可从同一步续做", async () => {
  let s = dispatch(market(), { id: "pause-take", type: "shortLoop", action: "accept:ledger" });
  s = dispatch(s, { id: "pause-start", type: "shortLoop", action: "step:ledger:source" });
  const commands: Intent[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const state = shallowRef(JSON.parse(JSON.stringify(s)) as State);
  const app = createApp(() => h(RoadPanel, { game: state.value, busy: false, onAct: intent => commands.push(intent) }));
  app.mount(host);
  apps.push(app);
  const hotspot = host.querySelector<HTMLButtonElement>('[data-hotspot="work"]')!;
  expect(hotspot.textContent).toContain("续办代校药单");
  hotspot.click();
  await nextTick();
  expect(host.querySelector('.npc-speech')).toBeNull();
  expect(host.textContent).toContain("第 2 / 2 步");
  const pause = [...host.querySelectorAll("button")].find(b => b.textContent?.includes("暂放活计"))!;
  pause.click();
  await nextTick();
  expect(host.querySelector('[aria-label="坊市短差"]')).toBeNull();
  expect(document.activeElement).toBe(hotspot);
  expect(commands).toEqual([]);
  expect(state.value.shortLoops.work).toEqual(s.shortLoops.work);
  hotspot.click();
  await nextTick();
  expect(host.querySelector('.npc-speech')).toBeNull();
  expect(host.textContent).toContain("第 2 / 2 步");
  const finish = [...host.querySelectorAll("button")].find(b => b.textContent?.includes("留出缺文"))!;
  finish.click();
  expect(commands).toEqual([{ type: "shortLoop", action: "step:ledger:omit" }]);
  host.remove();
});

it("与郁青交谈时只在回复区看药车，收起后恢复现场喊声", async () => {
  const host = document.createElement("div");
  const act = vi.fn();
  const app = createApp(RoadPanel, { game: { ...market(), herbs: 0, stones: 2 }, busy: false, onAct: act });
  app.mount(host);
  apps.push(app);
  const call = () => host.querySelector('[aria-label="循着喊声看药车"]');
  expect(call()).not.toBeNull();
  host.querySelector<HTMLButtonElement>('[data-hotspot="person"]')!.click();
  await nextTick();
  expect(call()).toBeNull();
  const buttons = [...host.querySelectorAll<HTMLButtonElement>(".conversation-dock button")];
  expect(buttons.find(b => b.textContent?.includes("去看下坡的药车"))?.disabled).toBe(false);
  const buy = buttons.find(b => b.textContent?.includes("就地购灵草"));
  expect(buy?.disabled).toBe(true);
  expect(buy?.textContent).toContain("还差 6 枚");
  host.querySelector<HTMLButtonElement>(".leave-conversation")!.click();
  await nextTick();
  expect(call()).not.toBeNull();
  expect(act).not.toHaveBeenCalled();
});

it("已带够四株药也能循声看车，查看不替玩家接差，办完不再拦路", async () => {
  const game = shallowRef({ ...market(), herbs: 4 });
  const host = document.createElement("div");
  const act = vi.fn();
  const app = createApp(() => h(RoadPanel, { game: game.value, busy: false, onAct: act }));
  app.mount(host);
  apps.push(app);
  const call = () => host.querySelector<HTMLButtonElement>('[aria-label="循着喊声看药车"]');
  call()!.click();
  await nextTick();
  expect(host.querySelector(".loop-job")?.textContent).toContain("护车到渡口");
  expect(act).not.toHaveBeenCalled();
  game.value = { ...game.value, shortLoops: { ...game.value.shortLoops,
    completed: { ...game.value.shortLoops.completed, cart: 1 } } };
  await nextTick();
  expect(call()).toBeNull();
});

it("郁青图摊有药可交时，先看下坡药车与免费辨药，最后再考虑交出四株", async () => {
  const host = document.createElement("div");
  const act = vi.fn();
  const app = createApp(RoadPanel, { game: { ...market(), herbs: 4, sense: 8, study: 2 }, busy: false, onAct: act });
  app.mount(host);
  apps.push(app);
  host.querySelector<HTMLButtonElement>('[data-hotspot="person"]')!.click();
  await nextTick();
  const list = [...host.querySelectorAll<HTMLButtonElement>(".chart-choices button")];
  expect(list[0].textContent).toContain("去看下坡的药车");
  expect(list[1].textContent).toContain("挑出毒叶");
  expect(list[2].textContent).toContain("交付灵草");
  list[0].click();
  await nextTick();
  expect(host.textContent).toContain("护车到渡口");
  expect(act).not.toHaveBeenCalled();
});
