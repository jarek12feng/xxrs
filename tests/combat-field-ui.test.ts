// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import { styleSoundKey } from "../src/scene2d/combat/style-sound";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";
import { createGame } from "../src/core";
import type { EquipmentContext } from "../src/equipment/context";
afterEach(() => vi.useRealTimers());
const baseline: CombatSnapshot = {
  id: "badger",
  turn: 0,
  player: 100,
  enemy: 76,
  enemyName: "赤背岩獾",
  enemyImage: "/art/qi-people-beasts/redback-badger.webp",
  effect: "none",
};
function setup(extra: { practiceSound?: boolean; realm?: number; art?: import("../src/combat").CombatArt; equipment?: EquipmentContext; healing?: number } = {}, initial = baseline) {
  const snapshot = shallowRef<CombatSnapshot | null>({ ...initial }),
    host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(CombatField, {
        ...extra,
        snapshot: snapshot.value,
        hero: "hero-male-qi",
        heroName: "行者",
      }),
  });
  const play = vi.fn(), stop = vi.fn();
  app.provide(styleSoundKey, { play, stop });
  app.mount(host);
  return { snapshot, host, play, stop, close: () => app.unmount() };
}
it("长春守势在落点分开显示承伤与回气，收势不重复触发", async () => {
  vi.useFakeTimers();
  const x = setup({ healing: 5 });
  try {
    x.snapshot.value = { ...baseline, turn: 1, effect: "guard", player: 98 };
    await nextTick();
    await vi.advanceTimersByTimeAsync(419);
    expect(x.play).not.toHaveBeenCalled();
    expect(x.host.querySelector(".combat-healing")).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(x.host.querySelector(".combat-player .combat-loss")?.textContent).toBe("−7");
    expect(x.host.querySelector(".combat-healing")?.textContent).toBe("回气 +5");
    const leaves = x.host.querySelector('[data-aura="spring"]');
    expect(leaves).toBeTruthy();
    await vi.advanceTimersByTimeAsync(301);
    expect(x.host.querySelector('[data-aura="spring"]')).toBe(leaves);
    expect(x.play.mock.calls).toEqual([["spring-return"]]);
    await vi.advanceTimersByTimeAsync(220);
    expect(x.host.querySelector("[data-aura]")).toBeNull();
  } finally { x.close(); }
});
it.each([[0, 92], [5, 0]] as const)("守势回气 %i、剩余气势 %i 时不误报", async (healing, player) => {
  vi.useFakeTimers();
  const x = setup({ healing });
  try {
    x.snapshot.value = { ...baseline, turn: 1, effect: "guard", player };
    await nextTick();
    await vi.advanceTimersByTimeAsync(421);
    expect(x.host.querySelector("[data-aura],.combat-healing")).toBeNull();
    expect(x.play).not.toHaveBeenCalled();
  } finally { x.close(); }
});
it.each([
  ["swordRush", "discern", "strike", "blade-pass", "blade-ring"],
  ["qiWave", "guard", "discern", "breath-draw", "breath-cut"],
] as const)("%s 出手与命中分拍，跳过后收声且仅显示一次扣血", async (art, previous, effect, first, hit) => {
  vi.useFakeTimers();
  const x = setup({ art }, { ...baseline, turn: 1, effect: previous });
  try {
    x.snapshot.value = { ...baseline, turn: 2, enemy: 45, effect };
    await nextTick();
    if (art === "qiWave") expect(x.host.querySelector('[data-aura="breath"]')).toBeTruthy();
    await vi.advanceTimersByTimeAsync(181);
    expect(x.play.mock.calls).toEqual([[first]]);
    await vi.advanceTimersByTimeAsync(240);
    expect(x.play.mock.calls).toEqual([[first], [hit]]);
    expect(x.host.querySelectorAll(".combat-enemy .combat-loss")).toHaveLength(1);
    x.host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(x.stop).toHaveBeenCalledOnce();
    expect(x.host.querySelector("[data-aura],[data-technique-hit]")).toBeNull();
  } finally { x.close(); }
});
it("mount is still; saved turn animates exact net damage; skip returns to still without mutating snapshot", async () => {
  vi.useFakeTimers();
  const x = setup();
  vi.runAllTimers(); // Drain Vue devtools bootstrap before measuring scene timers.
  try {
    expect(
      x.host.querySelector("[data-phase]")?.getAttribute("data-phase"),
    ).toBe("ready");
    const next = {
      ...baseline,
      turn: 1,
      player: 94,
      enemy: 60,
      effect: "strike",
    };
    x.snapshot.value = next;
    await nextTick();
    expect(
      x.host.querySelector("[data-phase]")?.getAttribute("data-phase"),
    ).toBe("approach");
    vi.advanceTimersByTime(180);
    await nextTick();
    expect(x.host.querySelector("[data-pose=attack]")).not.toBeNull();
    vi.advanceTimersByTime(240);
    await nextTick();
    expect(x.host.textContent).toContain("−16");
    expect(x.host.textContent).toContain("−6");
    expect(x.host.querySelector("[data-pose=hurt]")).not.toBeNull();
    x.host
      .querySelector<HTMLButtonElement>("button")!
      .dispatchEvent(new MouseEvent("click"));
    await nextTick();
    expect(
      x.host.querySelector("[data-phase]")?.getAttribute("data-phase"),
    ).toBe("ready");
    expect(x.snapshot.value).toEqual(next);
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    x.close();
  }
});

it("ordinary guard shows the equipped bottle only during the committed exchange", async () => {
  vi.useFakeTimers();
  const equipment = createGame("守器", "wood", 42);
  equipment.journey.relics.vial = 2;
  equipment.journey.equipped = "vial";
  const x = setup({ equipment });
  try {
    expect(x.host.querySelector(".tool-cast")).toBeNull();
    x.snapshot.value = { ...baseline, turn: 1, effect: "guard", player: 96 };
    await nextTick();
    expect(x.host.querySelector(".tool-cast.ordinary img")?.getAttribute("src"))
      .toBe("/art/items/vial-refined.webp");
    expect(x.host.querySelector("[data-advance]")).toBeNull();
    vi.advanceTimersByTime(420);
    await nextTick();
    expect(x.host.querySelector("[data-pose=guard]")).not.toBeNull();
    expect(x.host.textContent).toContain("−4");
    vi.advanceTimersByTime(520);
    await nextTick();
    expect(x.host.querySelector(".tool-cast")).toBeNull();
  } finally { x.close(); }
});

it.each([
  ["strike", "strike"], ["guard", "guard"], ["discern", "discern"],
] as const)("ordinary %s has a distinct contact cue at impact", async (effect, cue) => {
  vi.useFakeTimers();
  const x = setup();
  try {
    x.snapshot.value = { ...baseline, turn: 1, player: 91, enemy: 63, effect };
    await nextTick();
    expect(x.host.querySelector(".exchange-contact")).toBeNull();
    vi.advanceTimersByTime(420);
    await nextTick();
    expect(x.host.querySelector(".exchange-contact")?.getAttribute("data-contact")).toBe(cue);
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(x.host.querySelector(".exchange-contact")).toBeNull();
  } finally { x.close(); }
});

it("gives the tide sword a body-level recoil at contact and keeps it into the recovery beat", async () => {
  vi.useFakeTimers();
  const x = setup({ realm: 2, art: "tideCut" }, { ...baseline, effect: "discern" });
  try {
    x.snapshot.value = { ...baseline, turn: 1, enemy: 34, effect: "strike" };
    await nextTick();
    const opponent = x.host.querySelector(".combat-enemy");
    expect(opponent?.getAttribute("data-recoil")).toBeNull();
    vi.advanceTimersByTime(540);
    await nextTick();
    expect(opponent?.getAttribute("data-recoil")).toBe("tide");
    vi.advanceTimersByTime(520);
    await nextTick();
    expect(opponent?.getAttribute("data-recoil")).toBe("tide");
    vi.advanceTimersByTime(260);
    await nextTick();
    expect(opponent?.getAttribute("data-recoil")).toBeNull();
  } finally { x.close(); }
});

it.each([
  [6, 94, true], [6, 104, true], [0, 94, false], [0, 104, false], [6, 0, false],
] as const)("uses separately committed spirit bottle recovery %i at %i vigor", async (healing, player, show) => {
  vi.useFakeTimers();
  const x = setup({ art: "vialStream", healing });
  try {
    x.snapshot.value = { ...baseline, turn: 1, player, enemy: player === 104 ? 0 : 74, effect: "guard" };
    await nextTick();
    expect(x.host.querySelector(".vial-recovery")).toBeNull();
    vi.advanceTimersByTime(420);
    await nextTick();
    expect(!!x.host.querySelector(".vial-recovery")).toBe(show);
    expect(x.host.querySelector("[data-aura]")).toBeNull();
    expect(x.play).not.toHaveBeenCalled();
    if (player === 104) expect(!!x.host.querySelector('[data-impact="ward"]')).toBe(show);
    expect(x.host.querySelector(".combat-healing")?.textContent).toBe(show ? "回气 +6" : undefined);
    if (show) expect(x.host.querySelector(".combat-player .combat-loss")?.textContent).toContain(player === 104 ? "−2" : "−12");
    vi.advanceTimersByTime(520);
    await nextTick();
    expect(x.host.querySelector(".combat-healing")).toBeNull();
  } finally { x.close(); }
});

it.each([
  ["tideCut", "潮纹剑", "攻"], ["sealAnchor", "镇潮印", "守"],
  ["pearlReflect", "定神珠", "辨"], ["bellWard", "镇岳钟", "守"],
  ["mirrorRay", "照隙镜", "辨"], ["swordRush", "", "攻"],
] as const)("%s identifies its actual casting source and move", async (art, source, move) => {
  vi.useFakeTimers();
  const x = setup({ art });
  try {
    x.snapshot.value = { ...baseline, turn: 1, enemy: 59 };
    await nextTick();
    expect(x.host.querySelector(".combat-art small")?.textContent).toBe([move, source].filter(Boolean).join(" · "));
    expect(x.host.querySelector("[data-impact]")).toBeNull();
  } finally { x.close(); }
});

it("holds one finishing burst through recovery without marking a surviving opponent as defeated", async () => {
  vi.useFakeTimers();
  const x = setup();
  try {
    x.snapshot.value = { ...baseline, turn: 1, enemy: 1, effect: "strike" };
    await nextTick();
    vi.advanceTimersByTime(420); await nextTick();
    expect(x.host.querySelector(".finish-wake")).toBeNull();
    vi.advanceTimersByTime(520); await nextTick();
    x.snapshot.value = { ...baseline, turn: 2, enemy: 0, effect: "strike" };
    await nextTick();
    vi.advanceTimersByTime(420); await nextTick();
    const wake = x.host.querySelector(".combat-enemy .finish-wake");
    expect(wake).not.toBeNull();
    vi.advanceTimersByTime(300); await nextTick();
    expect(x.host.querySelector(".finish-wake")).toBe(wake);
    x.host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(x.host.querySelector(".finish-wake")).toBeNull();
  } finally { x.close(); }
});

it("tide sword reads the preceding saved guard and preserves the fatal hit pose", async () => {
  vi.useFakeTimers();
  const x = setup({ realm: 2, art: "tideCut" }, { ...baseline, effect: "guard" });
  try {
    x.snapshot.value = { ...baseline, turn: 1, effect: "strike", player: 0 };
    await nextTick();
    expect(x.host.querySelector(".artifact-flight")?.getAttribute("data-tide")).toBe("sheltered");
    vi.advanceTimersByTime(420);
    await nextTick();
    expect(x.host.querySelector("[data-pose=hurt]")).not.toBeNull();
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(x.host.querySelector(".tide-ward")).not.toBeNull();
    expect(x.host.querySelector("[data-pose=hurt]")).not.toBeNull();
  } finally { x.close(); }
});
it("missing enemy image retains identity and end/unmount removes all callbacks", async () => {
  vi.useFakeTimers();
  const x = setup();
  try {
    x.host
      .querySelector<HTMLImageElement>(".combat-enemy img")!
      .dispatchEvent(new Event("error"));
    await nextTick();
    expect(x.host.querySelector(".combat-enemy img")).toBeNull();
    expect(x.host.textContent).toContain("赤背岩獾");
    x.snapshot.value = { ...baseline, turn: 1, enemy: 60 };
    await nextTick();
    expect(vi.getTimerCount()).toBe(1);
    x.snapshot.value = null;
    await nextTick();
    expect(vi.getTimerCount()).toBe(0);
    expect(x.host.querySelector(".combat-field")).toBeNull();
    x.snapshot.value = baseline;
    await nextTick();
    x.snapshot.value = { ...baseline, turn: 1, enemy: 60 };
    await nextTick();
  } finally {
    x.close();
  }
  expect(vi.getTimerCount()).toBe(0);
});
it("reduced motion never schedules an exchange", async () => {
  vi.useFakeTimers();
  const original = window.matchMedia;
  window.matchMedia = vi.fn().mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
  const x = setup();
  try {
    x.snapshot.value = { ...baseline, turn: 1, enemy: 60 };
    await nextTick();
    expect(vi.getTimerCount()).toBe(0);
    expect(
      x.host.querySelector("[data-phase]")?.getAttribute("data-phase"),
    ).toBe("ready");
  } finally {
    x.close();
    window.matchMedia = original;
  }
});
it("supports matchMedia shims with matches only and cleans timers on unmount", async () => {
  vi.useFakeTimers();
  const original = window.matchMedia;
  window.matchMedia = vi.fn().mockReturnValue({ matches: false });
  const x = setup();
  try {
    x.snapshot.value = { ...baseline, turn: 1, enemy: 60 };
    await nextTick();
    expect(
      x.host.querySelector("[data-phase]")?.getAttribute("data-phase"),
    ).toBe("approach");
  } finally {
    x.close();
    window.matchMedia = original;
  }
  vi.runAllTimers();
  expect(vi.getTimerCount()).toBe(0);
});

it.each([
  [1, "tideCut", false], [2, "tideCut", true], [3, "qiWave", true],
  [2, "vialStream", false], [2, "bellWard", false],
] as const)("realm %i %s mounts the matching cast only during the exchange", async (realm, art, wide) => {
  vi.useFakeTimers();
  const x = setup({ realm, art });
  try {
    expect(x.host.querySelector(".realm-cast")).toBeNull();
    x.snapshot.value = { ...baseline, turn: 1, enemy: 50, effect: "guard" };
    await nextTick();
    expect(!!x.host.querySelector(".realm-cast")).toBe(wide);
    if (art === "vialStream" || art === "bellWard") {
      expect(x.host.querySelector(".tool-cast")?.getAttribute("data-tool")).toBe(art === "vialStream" ? "vial" : "bell");
    }
    vi.advanceTimersByTime(1500);
    await nextTick();
    expect(x.host.querySelector(".realm-cast,.tool-cast")).toBeNull();
  } finally { x.close(); }
});

it.each([
  ["strike", 0, 91, "finish", "hurt"],
  ["guard", 76, 100, null, "ward"],
  ["guard", 64, 94, "hit", "ward"],
  ["discern", 65, 100, "read", null],
  ["strike", 76, 100, null, null],
] as const)("keeps %s contact on its actual targets through recovery (%i/%i)", async (effect, enemy, player, foeCue, heroCue) => {
  vi.useFakeTimers();
  const x = setup();
  try {
    x.snapshot.value = { ...baseline, turn: 1, effect, enemy, player };
    await nextTick();
    const cues = () => ["enemy", "player"].map(side =>
      x.host.querySelector(".combat-" + side + " [data-impact]")?.getAttribute("data-impact") ?? null);
    expect(cues()).toEqual([null, null]);
    vi.advanceTimersByTime(420);
    await nextTick();
    expect(cues()).toEqual([foeCue, heroCue]);
    const losses = [...x.host.querySelectorAll(".combat-loss")];
    expect(losses.length).toBe(Number(player < 100) + Number(enemy < 76));
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(cues()).toEqual([foeCue, heroCue]);
    losses.forEach(el => expect(x.host.contains(el)).toBe(true));
    vi.advanceTimersByTime(220);
    await nextTick();
    expect(x.host.querySelector("[data-impact],.combat-loss")).toBeNull();
  } finally { x.close(); }
});

it.each([
  [baseline.enemyImage, "beast"],
  ["/art/characters/golem.webp", "stone"],
  ["/art/characters/raider.webp", "rival"],
] as const)("a committed incoming blow from %s has a distinct windup and contact", async (enemyImage, intent) => {
  vi.useFakeTimers();
  const start = {...baseline, enemyImage, tell: "guard" as const};
  const x = setup({}, start);
  try {
    expect(x.host.querySelector("[data-pressure]")).toBeNull();
    x.snapshot.value = {...start, turn:1, effect:"guard", player:98};
    await nextTick();
    expect(x.host.querySelector("[data-pressure]")?.getAttribute("data-pressure")).toBe(intent);
    vi.advanceTimersByTime(180); await nextTick();
    expect(x.host.querySelector(".incoming-stroke")).not.toBeNull();
    vi.advanceTimersByTime(240); await nextTick();
    expect(x.host.querySelector(".incoming-stroke")).toBeNull();
    vi.advanceTimersByTime(520); await nextTick();
    expect(x.host.querySelector("[data-pressure]")).toBeNull();
  } finally { x.close(); }
});

it("试器中的同一方印只脱手一次，跳过立刻清场", async () => {
  vi.useFakeTimers();
  const x = setup({ realm: 3, art: "sealAnchor", practiceSound: true });
  try {
    x.snapshot.value = { ...baseline, turn: 1, effect: "guard", enemy: 50, technique: "镇潮印·摧山" };
    await nextTick();
    expect(x.host.querySelectorAll("[data-tool-cast=tideSeal] img")).toHaveLength(1);
    expect(x.host.querySelector(".artifact-flight, .realm-cast")).toBeNull();
    expect(x.play).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(400);
    expect(x.host.querySelector(".refined.strike")).toBeTruthy();
    x.host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(x.host.querySelector(".refined")).toBeNull();
    await vi.advanceTimersByTimeAsync(2000);
    expect(x.host.querySelector(".combat-loss")).toBeNull();
  } finally { x.close(); }
});

it("灵宝阵中青木缚形与回照分轨，护身后才反震", async () => {
  vi.useFakeTimers();
  const x = setup({ realm: 3, art: "springBind", practiceSound: true });
  try {
    x.snapshot.value = { ...baseline, turn: 1, effect: "guard", enemy: 39, technique: "定神珠·回照" };
    await nextTick();
    expect(x.play.mock.calls).toEqual([["vine-return"]]);
    expect(x.host.querySelector(".ward")).toBeTruthy();
    expect(x.host.querySelector(".refined .echo")).toBeNull();
    await vi.advanceTimersByTimeAsync(410);
    expect(x.host.querySelector(".refined .echo")).toBeTruthy();
    await vi.advanceTimersByTimeAsync(450);
    expect(x.host.querySelector(".combat-enemy .combat-loss")?.textContent).toBe("−37");
  } finally { x.close(); }
});
