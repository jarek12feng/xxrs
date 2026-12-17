// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";

let dispose: () => void;
beforeEach(() => vi.useFakeTimers());
afterEach(() => { dispose(); vi.restoreAllMocks(); vi.useRealTimers(); });

function field(start: Partial<CombatSnapshot> = {}) {
  const host = document.createElement("div");
  const state = shallowRef<CombatSnapshot>({
    id: "rank5", turn: 0, enemy: 2200, player: 840, effect: "none", enemyName: "邱星罗", ...start,
  });
  const app = createApp(() => h(CombatField, {
    snapshot: state.value, sceneSpeech: null, hero: "hero-male-qi", heroName: "行者",
  }));
  app.mount(host);
  vi.runAllTimers();
  dispose = () => app.unmount();
  return {
    host,
    reverse: () => host.querySelector("[data-reversal]"),
    async commit(change: Partial<CombatSnapshot>) {
      state.value = { ...state.value, turn: state.value.turn + 1, ...change };
      await nextTick();
    },
  };
}

it("守后反击先呈现连招，余四分之一气势击破时才显逆转，无二次伤害", async () => {
  const x = field();
  await x.commit({ enemy: 590, player: 210, effect: "guard" });
  await vi.advanceTimersByTimeAsync(960);
  await x.commit({ enemy: 0, effect: "strike" });
  expect(x.host.querySelector("[data-link=counter]")?.textContent).toBe("卸力反击");
  await vi.advanceTimersByTimeAsync(419);
  expect(x.reverse()).toBeNull();
  await vi.advanceTimersByTimeAsync(1);
  const mark = x.reverse();
  expect(mark?.textContent).toBe("绝境逆转");
  expect(x.host.querySelector("[data-link]")).toBeNull();
  expect(x.host.querySelectorAll(".combat-enemy .combat-loss")).toHaveLength(1);
  expect(x.host.querySelector(".combat-enemy .combat-loss")?.textContent).toBe("−590");
  await vi.advanceTimersByTimeAsync(300);
  expect(x.reverse()).toBe(mark);
  await vi.advanceTimersByTimeAsync(220);
  expect(x.reverse()).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});

it.each([
  ["仍有余力", { player: 211 }, { enemy: 0 }],
  ["未破敌", {}, { enemy: 1 }],
  ["同归", {}, { player: 0, enemy: 0 }],
  ["换敌", {}, { id: "new", enemy: 0 }],
  ["读档后没有气势上限", { playerMax: undefined }, { enemy: 0 }],
] as const)("%s 不宣告逆转", async (_, before, after) => {
  const x = field({ playerMax: 840, turn: 5, player: 30, effect: "discern", ...before });
  await x.commit({ effect: "strike", ...after });
  await vi.advanceTimersByTimeAsync(480);
  expect(x.reverse()).toBeNull();
});

it("减少动态效果时直接显示战果", async () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  const x = field({ turn: 5, playerMax: 840, player: 30, effect: "guard" });
  await x.commit({ effect: "strike", enemy: 0 });
  expect(x.host.querySelector("[data-link],[data-reversal]")).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});
