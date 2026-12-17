// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import type { CombatArt, Move } from "../src/combat";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import { closingDistance, combatFootwork, stepsIntoDuel } from "../src/scene2d/combat/combat-footwork";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";

afterEach(() => vi.useRealTimers());

it("交锋按各场脚下间距落步，左右人物宽度不同也不穿身", () => {
  const hero = { offsetLeft: 160, offsetWidth: 180, offsetHeight: 300 };
  const foe = { offsetLeft: 620, offsetWidth: 100, offsetHeight: 200 };
  expect(closingDistance(hero, foe)).toBe(420 - 102);
  expect(closingDistance(hero, { ...foe, offsetLeft: 270 })).toBe(0);
  expect(closingDistance(hero, { ...foe, offsetHeight: 80 })).toBe(420 - 88);
});

it("人族可迎上接招，阵眼、异兽、石傀、未识别的立绘留在原场景", () => {
  for (const id of ["sect-contest/shen-li-v1", "foundation-journey/rank-luoli",
    "conclave/ye-wenling-v1", "secret-pact/he-chong-combat", "shadow-trail/ruan-zhi"])
    expect(stepsIntoDuel("/art/" + id + ".webp")).toBe(true);
  for (const id of ["conclave/spirit-array-stone-v1", "moon-pool/serpent", "characters/golem", "new"])
    expect(stepsIntoDuel("/art/" + id + ".webp")).toBe(false);
  expect(stepsIntoDuel()).toBe(false);
  expect(combatFootwork("strike", undefined, true)).toBeUndefined();
  expect(combatFootwork("strike", "tideCut")).toBeUndefined();
  expect(combatFootwork("guard", "sealAnchor")).toBeUndefined();
  expect(combatFootwork("discern", "pearlReflect")).toBeUndefined();
});

function mount(tell: Move, art?: CombatArt, quickBasics = false) {
  const host = document.createElement("div");
  const snapshot = shallowRef<CombatSnapshot>({
    id: "escort-1", enemyImage: "/art/characters/raider.webp", enemyName: "散修",
    player: 200, enemy: 300, turn: 0, effect: "none", tell,
  });
  const app = createApp({
    render: () => h(CombatField, { hero: "hero-male-qi", heroName: "问松", sceneSpeech: null, snapshot: snapshot.value, art, quickBasics }),
  });
  app.mount(host);
  vi.useFakeTimers();
  return { snapshot, host, close: () => app.unmount() };
}

it.each([
  ["drawEdge", "discern", "slip", "引锋入鞘"],
  ["bankEdge", "guard", "brace", "藏锋守势"],
  ["releaseEdge", "strike", "thrust", "截势断流"],
  ["offerBlood", "strike", "thrust", "以伤换势"],
  ["shedForce", "guard", "yield", "卸去追劲"],
  ["backlash", "strike", "thrust", "背水一斩"],
] as const)("%s 用落定的招式进入身法，命中只留一处招名，跳过即归位", async (art, move, step, title) => {
  const { snapshot, host, close } = mount("guard", art);
  try {
    expect(host.querySelector("[data-footwork]")).toBeNull();
    snapshot.value = { ...snapshot.value, turn: 1, effect: move, enemy: 120, tell: "discern" };
    await nextTick();
    expect(host.querySelector('[data-phase="approach"][data-rival] [data-pose="guard"]')).toBeTruthy();
    expect(host.querySelector("[data-footwork]")?.getAttribute("data-footwork")).toBe(step);
    await vi.advanceTimersByTimeAsync(180);
    expect(host.querySelector(".combat-enemy img")?.getAttribute("src")).toContain("raider-attack");
    expect(host.querySelector(".character-sprite")?.getAttribute("data-pose")).toBe(step === "thrust" ? "attack" : "guard");
    await vi.advanceTimersByTimeAsync(240);
    expect(host.querySelector(".combat-enemy img")?.getAttribute("src")).toContain("raider-hurt");
    expect(host.textContent?.split(title)).toHaveLength(2);
    expect(!!host.querySelector("[data-burst]")).toBe(art === "backlash");
    expect(host.querySelector(".combat-player .combat-loss")).toBeNull();
    host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.dispatchEvent(new MouseEvent("click"));
    await nextTick();
    expect(host.querySelector("[data-rival],[data-footwork],[data-burst]")).toBeNull();
    expect(host.querySelector('[data-phase="ready"] [data-pose="idle"]')).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
  } finally { close(); }
});

it("快速普攻仍按已保存的一合完成四拍，回撤后解除动作", async () => {
  const { snapshot, host, close } = mount("strike", undefined, true);
  try {
    snapshot.value = { ...snapshot.value, turn: 1, effect: "strike", enemy: 90, player: 180 };
    await nextTick();
    for (const [duration, phase, pose] of [[110, "approach", "guard"], [180, "strike", "attack"],
      [220, "impact", "hurt"], [130, "return", "idle"]] as const) {
      expect(host.querySelector(`[data-footwork="thrust"][data-phase="${phase}"] [data-pose="${pose}"]`)).toBeTruthy();
      await vi.advanceTimersByTimeAsync(duration);
    }
    expect(host.querySelector("[data-footwork]")).toBeNull();
    expect(host.querySelector("[data-phase=ready]")).toBeTruthy();
  } finally { close(); }
});
