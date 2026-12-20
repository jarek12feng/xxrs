// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import AutoDuel from "../src/scene2d/combat/AutoDuel.vue";
import type { CombatOption } from "../src/scene2d/combat/CombatBar.vue";
import { provideBattleTempo } from "../src/scene2d/combat/battle-tempo";

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { localStorage.clear(); vi.useRealTimers(); });

function attack(incoming = 1, herbs = 0): CombatOption {
  return { id: "strike", label: "反击", forecast: { incoming, damage: 5, healing: 0, herbs } };
}

function mount(options: CombatOption[] = [attack()]) {
  const host = document.body.appendChild(document.createElement("div"));
  const battle = shallowRef({
    previous: "none", options, turn: 4, player: 50, playerMax: 100, enemy: 90, enemyMax: 110,
    enemyName: "赤背岩獾", herbs: 8, busy: false, tell: "后爪压低", heavy: false, takeover: false,
    pauseReason: "", objective: "", mortal: "",
  });
  const onMove = vi.fn(), onManual = vi.fn();
  let tempo!: ReturnType<typeof provideBattleTempo>;
  const app = createApp({ setup() {
    tempo = provideBattleTempo();
    return () => h(AutoDuel, { ...battle.value, onMove, onManual });
  } });
  app.mount(host);
  const button = (name: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === name);
  return {
    host, onMove, onManual, button, tempo,
    async click(name: string) {
      const b = button(name);
      expect(b?.disabled, name).toBe(false);
      b!.click();
      await nextTick();
    },
    async update(props: Partial<typeof battle.value>) {
      battle.value = { ...battle.value, ...props };
      await nextTick();
    },
    close() { app.unmount(); host.remove(); },
  };
}

it("四倍开打与慢放走同一招式，按已落定的回合计数，暂停、接管均取消后续出招", async () => {
  const s = mount();
  try {
    await s.click("4× 开打");
    expect(s.button("4×")?.getAttribute("aria-pressed")).toBe("true");
    await vi.advanceTimersByTimeAsync(50);
    expect(s.onMove).toHaveBeenCalledWith("strike");
    expect(s.tempo.rate.value).toBe(4);
    expect(s.host.textContent).toContain("已过 0 合");
    s.tempo.playing.value = true;
    await s.update({ turn: 5 });
    await vi.advanceTimersByTimeAsync(2000);
    expect(s.onMove).toHaveBeenCalledOnce();
    expect(s.host.textContent).toContain("已过 1 合");
    await s.click("暂停");
    expect(s.host.textContent).toContain("反击");
    s.tempo.playing.value = false;
    await vi.advanceTimersByTimeAsync(1000);
    expect(s.onMove).toHaveBeenCalledOnce();
    await s.click("继续斗法");
    await s.click("手动接管");
    expect(s.onManual).toHaveBeenCalledWith();
    await vi.advanceTimersByTimeAsync(2000);
    expect(s.onMove).toHaveBeenCalledOnce();
  } finally { s.close(); }
  expect(s.tempo.rate.value).toBe(1);
});

it("身陨、特殊目标及待玩家处理的事务不提供快捷入口，草药额度和败退风险同样约束快慢两档", async () => {
  const s = mount([attack(50)]);
  try {
    for (const options of [[attack(50)], [attack(1, 1)]]) {
      await s.update({ options });
      expect(s.button("4× 开打")?.disabled).toBe(true);
      expect(s.button("开始斗法")?.disabled).toBe(true);
    }
    await s.update({ options: [attack()], mortal: "失守将陨落" });
    expect(s.button("4× 开打")).toBeUndefined();
    expect(s.button("开始斗法")?.disabled).toBe(true);
    await s.update({ mortal: "", objective: "亲自决定是否采药" });
    expect(s.button("4× 开打")).toBeUndefined();
    await s.update({ objective: "", pauseReason: "等待决断" });
    expect(s.button("4× 开打")).toBeUndefined();
    expect(s.onMove).not.toHaveBeenCalled();
  } finally { s.close(); }
});

it("跳过演出也要等前台恢复并重新确认，普通接招不会打断，重击前交还控制", async () => {
  const s = mount();
  try {
    await s.update({ takeover: true, heavy: true });
    await s.click("4× 开打");
    await s.click("跳至结算");
    window.dispatchEvent(new Event("blur"));
    await vi.advanceTimersByTimeAsync(200);
    expect(s.onMove).not.toHaveBeenCalled();
    await s.click("继续斗法");
    await vi.advanceTimersByTimeAsync(1);
    expect(s.onMove).toHaveBeenCalledOnce();
    const draw = { ...attack(), id: "drawEdge", label: "引锋入鞘" };
    await s.update({ turn: 5, heavy: false, options: [attack(), draw] });
    await vi.advanceTimersByTimeAsync(1);
    expect(s.onMove).toHaveBeenCalledTimes(2);
    await s.update({ turn: 6, heavy: true });
    await vi.advanceTimersByTimeAsync(1);
    expect(s.onManual).toHaveBeenCalledWith("heavy");
    expect(s.onMove).toHaveBeenCalledTimes(2);
  } finally { s.close(); }
});
