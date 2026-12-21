// @vitest-environment happy-dom
import { createApp, nextTick } from "vue";
import { expect, it } from "vitest";
import { createGame, type Intent, type State } from "../src/core";
import RoadLetter from "../src/origin-road/RoadLetter.vue";
import RetreatOpportunity from "../src/progression/RetreatOpportunity.vue";
import { originDeadline } from "../src/origin-road/window";
import { retreatPlan } from "../src/retreat";

function cave() {
  const game = createGame("林川", "wood", 42, "sturdy", "male");
  game.qiJourney.gates = 2;
  game.qiJourney.people.core = true;
  game.qiJourney.cultivation.middle = true;
  game.qiJourney.vaultFind = "readSeal";
  game.qiJourney.originRoad = { at: game.month };
  game.qi = 245;
  game.stones = 100;
  return game;
}

async function visit(game: State, play: (ui: {
  host: HTMLDivElement;
  button: (label: string) => HTMLButtonElement;
  click: (label: string) => Promise<void>;
  commands: Intent[];
}) => Promise<void>) {
  const commands: Intent[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(RoadLetter, { game, busy: false, onAct: (i: Intent) => commands.push(i) });
  app.mount(host);
  const button = (label: string) => [...host.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent?.includes(label))!;
  const click = async (label: string) => { button(label).click(); await nextTick(); };
  try { await play({ host, click, button, commands }); }
  finally { app.unmount(); host.remove(); }
}

it("看阵、换法、收图均不耗资源，重开不沿用上次确认，出阵后仍算雇资", async () => {
  const game = cave();
  game.month = originDeadline(game.qiJourney.originRoad!) - 1;
  await visit(game, async ({ host, click, button, commands }) => {
    await click("借岁阵图");
    expect(host.querySelector("dialog[open]")?.textContent).toContain("修为 245 → 269");
    expect(host.querySelector("dialog[open]")?.textContent).toContain("会错过药谷移根之约");
    await click("以灵石入阵");
    expect(host.textContent).toContain("出阵后只靠清修仍会迟");
    expect(host.textContent).toContain("1 中品 → 4 下品");
    expect(host.textContent).toContain("尚缺 36 下品");
    expect(host.textContent).toContain("研修护身诀");
    await click("以寿元入阵");
    expect(host.textContent).toContain("余寿 86 年 → 73 年 11 月");
    expect(host.textContent).not.toContain("尚缺");
    await click("收起");
    await click("借岁阵图");
    expect(button("确认启阵")).toBeUndefined();
    await click("以寿元入阵");
    expect(commands).toEqual([]);
    await click("确认启阵 · 永久折寿 12 年");
    expect(commands).toEqual([{ type: "qiJourney", action: "seal:years" }]);
    expect(host.querySelector("dialog[open]")).toBeNull();
    expect(button("确认启阵")).toBeUndefined();
    expect(game.stones).toBe(100);
  });
});

it("灵台角色已达提前赴约门槛时提示先看路引，折寿若妨碍归程则单独警示", async () => {
  const game = cave();
  game.aptitude = "perceptive";
  game.sense = 10;
  for (const gate of game.qiJourney.preparations) gate.medicine = 3;
  game.qi = 300;
  game.limit = game.age + 146;
  await visit(game, async ({ host, click }) => {
    await click("借岁阵图");
    expect(host.querySelector("dialog[open]")?.textContent).toContain("修为已够赴约");
    await click("以寿元入阵");
    expect(host.textContent).toContain("出阵后余寿不足一趟来回");
    await click("以灵石入阵");
    expect(host.textContent).not.toContain("出阵后余寿不足一趟来回");
  });
});

it.each(["last", "expired", "cash"] as const)("路引 %s 时仍能独立使用阵图，不承诺恢复旧约", async stage => {
  const game = cave();
  const road = game.qiJourney.originRoad!;
  game.month = originDeadline(road) + Number(stage === "expired");
  if (stage === "cash") Object.assign(road, { outcome: "cash", decided: game.month });
  await visit(game, async ({ host, click, button, commands }) => {
    expect(button("案上路引")).toBeDefined();
    await click("借岁阵图");
    const text = host.querySelector("dialog[open]")!.textContent!;
    expect(text.includes("会错过药谷移根之约")).toBe(stage === "last");
    expect(text).not.toContain("距最迟动身");
    await click("以灵石入阵");
    await click("确认启阵");
    expect(commands).toEqual([{ type: "qiJourney", action: "seal:stones" }]);
  });
});

it("灵石不足和余寿不足均显示规则拒绝，阵图失效后不再提示", async () => {
  const game = cave();
  game.stones = 95;
  game.limit = game.age + 145;
  await visit(game, async ({ click, button }) => {
    await click("借岁阵图");
    expect(button("灵石不足").disabled).toBe(true);
    expect(button("余寿不足以出阵").disabled).toBe(true);
  });
  const reminder = () => {
    const host = document.createElement("div");
    const app = createApp(RetreatOpportunity, { game, plain: retreatPlan(game), pace: "regular" });
    app.mount(host);
    try { return host.textContent; } finally { app.unmount(); }
  };
  expect(reminder()).toContain("洞府案上还有借岁阵图");
  game.qiJourney.sealUse = "seal:years";
  expect(reminder()).not.toContain("借岁阵");
  await visit(game, async ({ button }) => {
    expect(button("借岁阵图")).toBeUndefined();
    expect(button("案上路引")).toBeDefined();
  });
});

it("临近上限显示实际所得和折寿净差，即使赶上也不把赶路时间算成额外寿限", async () => {
  const game = cave();
  game.qi = 319;
  game.month = originDeadline(game.qiJourney.originRoad!) - 1;
  await visit(game, async ({ host, click }) => {
    await click("借岁阵图");
    await click("以寿元入阵");
    const text = host.querySelector("dialog[open]")!.textContent;
    expect(text).toContain("修为 319 → 320（+1）");
    expect(text).toContain("届时余寿少");
    expect(text).toContain("出阵当月就要动身");
  });
});
