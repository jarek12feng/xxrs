// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import CombatBar, { type CombatOption } from "../src/scene2d/combat/CombatBar.vue";

const disposals: Array<() => void> = [];
afterEach(() => {
  disposals.splice(0).forEach(stop => stop());
  localStorage.clear();
  vi.useRealTimers();
});

function move(id: string, label: string, hp: number, enemy: number, extras: Partial<CombatOption> = {}): CombatOption {
  return { id, label, preview: "可试招", forecast: {
    incoming: 35 - hp, damage: 40 - enemy, healing: 0, herbs: 0, battle: { hp, enemy },
    outcome: !hp ? "loss" : !enemy ? "win" : "ongoing",
  }, ...extras };
}
const guard = move("guard", "守势化劲", 31, 30);
const strike = move("strike", "破绽反击", 12, 16);
const chain = move("offerBlood", "以伤换势", 7, 9, { category: "art" });

function mount(options = [guard, strike, chain]) {
  const host = document.body.appendChild(document.createElement("div"));
  const onMove = vi.fn();
  const state = shallowRef({
    options, player: 35, playerMax: 50, enemy: 40, enemyMax: 60, turn: 2, busy: false,
    tell: "铜臂将落", enemyName: "铜卫", autoBattle: { key: "test", herbs: 14, previous: "none", heavy: false },
  });
  const app = createApp({ render: () => h(CombatBar, { ...state.value, onMove }) });
  app.mount(host);
  disposals.push(() => { app.unmount(); host.remove(); });
  const button = (selector: string) => host.querySelector<HTMLButtonElement>(selector)!;
  return {
    host, onMove, button, text: () => host.querySelector(".move-reading")?.textContent,
    async update(patch: Partial<typeof state.value>) {
      state.value = { ...state.value, ...patch };
      await nextTick();
    },
    async click(label: string) {
      [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label)!.click();
      await nextTick();
    },
  };
}

it("方向键跳过禁招，P 留招跨栏对比，换合清空且试招不提交", async () => {
  const s = mount([guard, move("discern", "辨影", 25, 30, {disabled: true}), strike, chain]);
  const first = s.button('[data-combat-command="guard"]');
  first.focus();
  await nextTick();
  expect(s.text()).toContain("下合可接截势断流");
  first.dispatchEvent(new KeyboardEvent("keydown", { key: "p", bubbles: true }));
  first.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  await nextTick();
  expect(document.activeElement).toBe(s.button('[data-combat-command="strike"]'));
  expect(s.text()).toContain("伤敌 +14 · 自身余势 −19");
  s.button(".chain-tab").click();
  await nextTick();
  s.button('[data-combat-command="offerBlood"]').focus();
  await nextTick();
  expect(s.text()).toContain("相比「守势化劲」伤敌 +21 · 自身余势 −24");
  expect(s.onMove).not.toHaveBeenCalled();
  await s.update({ turn: 3 });
  expect(s.host.querySelector(".combat-vitals")?.textContent).not.toContain("→");
  expect(s.text()).not.toContain("守势化劲");
});

it("未看清的招式不能留招或泄露精确数值与后续接招", async () => {
  const s = mount([{ ...strike, concealed: true, preview: "余势过半" }, chain]);
  const b = s.button('[data-combat-command="strike"]');
  b.focus();
  b.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true }));
  await nextTick();
  expect(s.text()).toBe("余势过半");
  expect(s.host.querySelector(".kept-move")).toBeNull();
  expect(s.host.querySelector(".combat-vitals")?.textContent).not.toContain("→");
});

it("右键比较时优先说清胜败，右键原招取消", async () => {
  const s = mount([guard, move("strike", "反击", 0, 5)]);
  const b = s.button('[data-combat-command="guard"]');
  b.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true }));
  s.button('[data-combat-command="strike"]').focus();
  await nextTick();
  expect(s.text()).toContain("本合落败");
  b.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true }));
  await nextTick();
  expect(s.host.querySelector(".kept-move")).toBeNull();
});

it("自动无安全常规招时，手动接管直接打开可收招的背水，仍需亲自出招", async () => {
  const s = mount([move("guard", "守势", 0, 10), move("backlash", "背水一斩", 35, 0, { category: "art" })]);
  await s.click("自动斗法");
  expect(s.host.textContent).toContain("背水一斩");
  await s.click("手动斗法");
  expect(s.button(".chain-tab").getAttribute("aria-pressed")).toBe("true");
  expect(s.onMove).not.toHaveBeenCalled();
  s.button('[data-combat-command="backlash"]').click();
  expect(s.onMove).toHaveBeenCalledWith("backlash");
});

it("勾选接手后第二合重击停手，手动栏不自动执行任何招式", async () => {
  vi.useFakeTimers();
  const s = mount();
  s.button(".takeover input").click();
  await nextTick();
  await s.click("自动斗法");
  await s.click("4× 开打");
  await vi.advanceTimersByTimeAsync(300);
  expect(s.onMove).toHaveBeenCalledTimes(1);
  await s.update({ turn: 3, autoBattle: { key: "test", herbs: 14, previous: "guard", heavy: true } });
  await vi.advanceTimersByTimeAsync(1400);
  expect(s.host.textContent).toContain("重击将至");
  expect(s.onMove).toHaveBeenCalledTimes(1);
});
