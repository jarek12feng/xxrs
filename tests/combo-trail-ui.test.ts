// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { combatArts, type CombatArt } from "../src/combat";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import { provideBattleTempo } from "../src/scene2d/combat/battle-tempo";
import { styleSoundKey } from "../src/scene2d/combat/style-sound";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";

let dispose: () => void;
beforeEach(() => vi.useFakeTimers());
afterEach(() => { dispose?.(); vi.useRealTimers(); });

function field(previous: string, art?: CombatArt, rate = 1, pursuit?: "bait" | "short" | "intercept") {
  const host = document.body.appendChild(document.createElement("div"));
  const initial: CombatSnapshot = { id:"well", turn:1, player:100, enemy:80, enemyName:"守阵石偶",
    enemyImage:"/art/characters/golem.webp", effect:previous };
  const snapshot = shallowRef(initial);
  let tempo!: ReturnType<typeof provideBattleTempo>;
  const app = createApp({setup(){
    tempo = provideBattleTempo();
    tempo.rate.value = rate;
    return () => h(CombatField, { snapshot:snapshot.value, art, pursuit, hero:"hero-male-qi", heroName:"行者" });
  }});
  const play = vi.fn(), stop = vi.fn();
  app.provide(styleSoundKey, { play, stop });
  app.mount(host);
  dispose = () => { app.unmount(); host.remove(); };
  return {
    host, tempo, play, stop,
    trail: () => host.querySelector("[data-combo]"),
    async hit(change: Partial<CombatSnapshot> = {}) {
      snapshot.value = {...initial, turn:2, enemy:45, effect:art ? combatArts[art].move : "strike", ...change};
      await nextTick();
    },
  };
}

it.each([
  ["guard", "qiWave", "breath"], ["discern", "swordRush", "pursuit"],
  ["guard", "tideCut", "sheltered"], ["discern", "tideCut", "released"],
  ["guard", undefined, "counter"], ["discern", undefined, "opening"],
] as const)("%s 接 %s 只在该招已落地后牵引前一式，招尾清除", async (previous,art,kind) => {
  const f = field(previous,art);
  expect(f.trail()).toBeNull();
  await f.hit();
  expect(f.trail()?.getAttribute("data-combo")).toBe(kind);
  await vi.advanceTimersByTimeAsync(200);
  expect(f.trail()?.querySelector("svg")).toBeTruthy();
  await vi.advanceTimersByTimeAsync(240);
  expect(f.host.querySelectorAll(".combat-enemy .combat-loss")).toHaveLength(1);
  expect(f.host.querySelector(".combat-enemy .combat-loss")?.textContent).toBe("−35");
  await vi.advanceTimersByTimeAsync(510);
  expect(f.trail()).toBeNull();
});

it.each([1,2,4])("同一合各阶段沿用起手时的 %i 倍速，手动接管不重计", async rate => {
  const f = field("guard","qiWave",rate);
  await f.hit();
  expect(f.play.mock.calls).toEqual([["breath-draw"]]);
  f.tempo.rate.value = 1;
  await vi.advanceTimersByTimeAsync(430/rate);
  expect(f.play.mock.calls).toEqual([["breath-draw"],["breath-cut"]]);
  const style = f.host.querySelector<HTMLElement>(".combat-field")!.style;
  expect(style.getPropertyValue("--duel-scale")).toBe(String(1/rate));
  expect(style.getPropertyValue("--impact-time")).toBe(520/rate+"ms");
  f.host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
  await nextTick();
  expect(f.trail()).toBeNull();
  expect(f.stop).toHaveBeenCalledOnce();
  expect(f.tempo.playing.value).toBe(false);
});

it.each([
  ["未伤敌",{enemy:80}], ["新场",{id:"other"}], ["跨合",{turn:4}], ["采集",{fieldwork:true}], ["身陨",{player:0}],
] as const)("%s 不误播连招",async(_, change)=>{
  const f=field("guard","qiWave");
  await f.hit(change);
  expect(f.trail()).toBeNull();
});
it.each(["bait","short"] as const)("追剑被诱或未及目标时不夸大追击 %s", async pursuit => {
  const f=field("discern","swordRush",1,pursuit);
  await f.hit();
  expect(f.trail()).toBeNull();
  await vi.advanceTimersByTimeAsync(430);
  expect(f.play.mock.calls).toEqual([["blade-pass"]]);
});
it("跳至结算不播放连招", async()=>{
  const f=field("guard","qiWave",0);
  await f.hit();
  expect(f.trail()).toBeNull();
  expect(f.play).not.toHaveBeenCalled();
  expect(f.host.querySelector("[data-aura]")).toBeNull();
  expect(f.tempo.playing.value).toBe(false);
});

it("同一合提交前的换姿势不能覆盖上一招的实绩", async()=>{
  const f=field("guard");
  await f.hit({turn:1,enemy:80,effect:"strike"});
  expect(f.trail()).toBeNull();
  await f.hit();
  expect(f.trail()?.getAttribute("data-combo")).toBe("counter");
});
