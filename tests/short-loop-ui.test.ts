import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import RoadPanel from "../src/RoadPanel.vue";
import ShortLoopBoard from "../src/short-loop/ShortLoopBoard.vue";
import { dispatch, type Intent, type State } from "../src/core";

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
  expect(host.textContent).not.toContain("坊市短差");
  hotspot!.click();
  await nextTick();
  expect(host.textContent).toContain("坊市短差");
  for (const title of ["代校药单", "分拣潮药", "护车到渡口"]) {
    expect(host.textContent).toContain(title);
  }
  expect(host.querySelectorAll(".loop-job")).toHaveLength(3);
  expect(host.textContent).toContain("压力到 5 即失手");
  expect(host.textContent).toContain("报酬 灵石 6 下品 · 心得 +1");
  expect(host.textContent).toContain("差事缘由与用途");
  expect(host.textContent).toContain("点校药单可积累心得");
  expect(host.textContent).toContain("盘缠");
  expect(host.textContent).not.toContain("不会把图角交给你");
  [...host.querySelectorAll<HTMLButtonElement>("button")]
    .find((b) => b.textContent?.includes("接下这桩"))!
    .click();
  await nextTick();
  expect(seen).toEqual([{ type: "shortLoop", action: "accept:ledger" }]);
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
