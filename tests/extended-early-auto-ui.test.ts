// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef, type Component, type App } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { dispatch, turnPreview, type Intent, type State } from "../src/core";
import RescueCombat from "../src/opening-combat/RescueCombat.vue";
import SocialPanel from "../src/SocialPanel.vue";
import { rescueCheckpoint, arenaBattleCheckpoint } from "../tools/early-combat-checkpoint";
import { arenaAutoForecast } from "../src/arena/forecast";
import { freshSpirit } from "../src/combat/spirit-order";
import { arenaFixture } from "../tools/growth-balance";

let app: App;
beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { app?.unmount(); document.body.replaceChildren(); vi.useRealTimers(); });

function mount(panel: Component, initial: State) {
  const game = shallowRef(initial);
  const commands: Intent[] = [];
  const onAct = (intent: Intent) => {
    commands.push(intent);
    game.value = dispatch(game.value, { ...intent, id: "extended-early-" + commands.length });
  };
  app = createApp({ render: () => h(panel, {
    game: game.value, busy: false, onAct, ...(panel === SocialPanel ? { mode: "arena", running: false } : {}),
  }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  const replay = () => commands.reduce((g, command, i) => dispatch(g, { ...command, id: "extended-early-" + (i + 1) }), initial);
  return { game, commands, replay };
}

function button(text: string) {
  const el = [...document.querySelectorAll("button")].find(b => b.textContent?.trim() === text);
  expect(el, text).toBeDefined();
  return el!;
}
async function click(text: string) {
  const el = button(text);
  expect(el.disabled, text).toBe(false);
  el.click();
  await nextTick();
}
async function set(label: string, id: string) {
  const slot = document.querySelector<HTMLSelectElement>(`[aria-label="${label}"]`)!;
  slot.value = id;
  expect(slot.value).toBe(id);
  slot.dispatchEvent(new Event("change"));
  await nextTick();
}
async function plan(id = "") {
  await click("自动斗法");
  await set("起手第一招", id);
}
async function run() {
  await click("开始斗法");
  await click("跳至结算");
  await vi.advanceTimersByTimeAsync(1600);
}

it("山祠只在真实救援交锋中依次稳门、辨流、截阵，救出药工后停止", async () => {
  const { game, commands, replay } = mount(RescueCombat, rescueCheckpoint());
  await plan("guard");
  await set("起手第二招", "discern");
  await set("起手第三招", "strike");
  await run();
  expect(commands).toEqual(["guard", "discern", "strike"].map(action => ({ type: "adventure", action })));
  expect(game.value.adventure.rescue).toBeNull();
  expect(game.value.adventure.step).toBe("home");
  expect(game.value).toEqual(replay());
});

it("听松擂台按公开报价出招，行动前不掷骰，结算与手动重放一致", async () => {
  const initial = arenaBattleCheckpoint();
  const { commands, game, replay } = mount(SocialPanel, initial);
  await plan("discern");
  expect(game.value.seed).toBe(initial.seed);
  expect(commands).toHaveLength(0);
  await run();
  expect(commands[0]).toEqual({ type: "arenaTurn", stance: "discern" });
  expect(commands.length).toBeLessThanOrEqual(6);
  expect(game.value.seed).not.toBe(initial.seed);
  expect(game.value.herbs).toBe(initial.herbs);
  expect(game.value).toEqual(replay());
});

it("擂台仅以当前可见的最低伤敌、最低回气和最高承伤、最高耗草评估", () => {
  const preview = turnPreview(arenaBattleCheckpoint(), "discern")!;
  const { enemyLoss, playerLoss, healing, herbs } = preview.forecast;
  expect(arenaAutoForecast(preview)).toMatchObject({
    forecast: { damage: enemyLoss[0], incoming: playerLoss[1], healing: healing[0], herbs: herbs[1] },
  });
});

it("擂台启用灵瓶必须手动授权，当场用量不超过一株", async () => {
  const initial = arenaFixture("spring", 42, "vial");
  const { game, commands, replay } = mount(SocialPanel, initial);
  await plan("vialStream");
  expect(button("开始斗法").disabled).toBe(true);
  await set("本场灵草上限", "1");
  await run();
  expect(commands[0]).toMatchObject({ type: "arenaTurn", art: "vialStream" });
  expect(game.value.herbs).toBe(initial.herbs - 1);
  expect(game.value).toEqual(replay());
});

it("擂台查看方案后仍保留手选副令，自动斗法只用留念", async () => {
  const initial = arenaBattleCheckpoint();
  initial.realm = 3;
  initial.social.arena.duel!.spirit = freshSpirit();
  const { commands } = mount(SocialPanel, initial);
  const shelter = () => document.querySelector<HTMLButtonElement>(".spirit-orders button:nth-of-type(2)")!;
  shelter().click();
  await click("自动斗法");
  await click("手动斗法");
  expect(shelter().getAttribute("aria-pressed")).toBe("true");
  await plan();
  await run();
  expect(commands.length).toBeGreaterThan(0);
  for (const command of commands) expect(command).toMatchObject({ type: "arenaTurn", order: "rest" });
});

it.each([42, 8192])("擂台抢先胜负未定时不按种子 %i 预读胜负", async seed => {
  const initial = arenaFixture("blade", seed, "sword");
  const low = turnPreview(initial, "break")!.forecast.enemyLoss[0];
  Object.assign(initial.social.arena.duel!, { hp: 1, enemyHp: low + 1 });
  expect(turnPreview(initial, "break")!.risk).toBe("possible");
  const { commands, game } = mount(SocialPanel, initial);
  await plan("strike");
  expect(button("开始斗法").disabled).toBe(true);
  expect(document.querySelector(".duel-plan")?.textContent).toContain("落败");
  await vi.advanceTimersByTimeAsync(1000);
  expect(commands).toHaveLength(0);
  expect(game.value.seed).toBe(initial.seed);
});
