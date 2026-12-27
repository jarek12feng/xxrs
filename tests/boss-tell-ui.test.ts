// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";

const guardian: CombatSnapshot = {
  id: "qi-1-3-platform-guardian", enemyImage: "/art/scene2d/platform-guardian-v1.png",
  enemyName: "凝元守台傀儡", turn: 0, player: 80, enemy: 150, tell: "guard", effect: "none",
};
const golem = "/art/characters/golem.webp";
const raider = "/art/characters/raider.webp";
let dispose: (() => void) | undefined;

function field(initial = guardian, aftermath?: "neutral") {
  vi.useFakeTimers();
  const host = document.createElement("div");
  const snapshot = shallowRef(initial);
  const app = createApp({ render: () => h(CombatField, {
    snapshot: snapshot.value, hero: "hero-male-qi", heroName: "行者", aftermath,
  }) });
  app.mount(host);
  dispose = () => app.unmount();
  return { host, snapshot, cue: () => host.querySelector<HTMLElement>("[data-boss-tell]") };
}

afterEach(() => {
  dispose?.();
  dispose = undefined;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it.each([
  [guardian.id, guardian.enemyImage, "stone"],
  ["qi-0-3-spring-python", "/art/scene2d/spring-python-v1.png", "beast"],
  ["well", golem, "stone"],
  ["escort-7", "/art/bestiary/root.webp", "sickle"],
  ["frontier", "/art/bestiary/wind.webp", "claw"],
  ["sluice", "/art/bestiary/sluice.webp", "anchor"],
  ["lizhao-inner", undefined, "venom"],
  ["sea-2", "/art/puppets/pearl-dragon.webp", "surge"],
  ["qi-narrative-branch", raider, "rival"],
  ["rank5", "/art/characters/qiuxingluo.webp", "array"],
  ["escort-7", raider, undefined],
  ["sea-1", golem, undefined],
  ["qi-0-1-spring-python", "/art/qi-people-beasts/spring-python.webp", undefined],
  ["qi-1-1-corridor-guardian", "/art/scene2d/corridor-guardian-v1.png", undefined],
  ["arena-2", "/art/characters/qiuxingluo.webp", undefined],
] as const)("%s 按守关身份区分来势，不凭立绘给普通对手加特效", (id, enemyImage, kind) => {
  const { cue } = field({ ...guardian, id, enemyImage });
  expect(cue()?.dataset.bossTell).toBe(kind);
});

it("重砸蓄力与下压跟随已出手的来势，即使被完全化解也不虚报伤害", async () => {
  const { host, snapshot, cue } = field();
  expect(cue()?.dataset.stage).toBe("ready");
  expect(cue()?.getAttribute("aria-hidden")).toBe("true");
  snapshot.value = { ...guardian, turn: 1, tell: "discern", effect: "guard", enemy: 130 };
  await nextTick();
  expect(cue()?.dataset.stage).toBe("approach");
  await vi.advanceTimersByTimeAsync(190);
  expect(cue()?.dataset.stage).toBe("strike");
  await vi.advanceTimersByTimeAsync(240);
  expect(cue()).toBeNull();
  expect(host.querySelector(".combat-player .combat-loss")).toBeNull();
});

it("下合的重招仅在本合结束后预告，跳过本次重招后清场", async () => {
  const before = { ...guardian, id: "sea-2", enemyImage: "/art/puppets/pearl-dragon.webp", enemyName: "鳞蛟" };
  const { host, snapshot, cue } = field({ ...before, turn: 2, tell: "discern" });
  const skip = async () => {
    host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
  };
  expect(cue()).toBeNull();
  snapshot.value = { ...before, turn: 3, effect: "discern", enemy: 95 };
  await nextTick();
  expect(cue()).toBeNull();
  await skip();
  expect(cue()?.dataset.stage).toBe("ready");
  snapshot.value = { ...before, turn: 4, effect: "guard", enemy: 80, player: 73, tell: "strike" };
  await nextTick();
  expect(cue()?.dataset.stage).toBe("approach");
  await skip();
  expect(cue()).toBeNull();
});

it("撤退后留在场上的末帧不再提示来势", () => {
  expect(field(guardian, "neutral").cue()).toBeNull();
});

it("减少动态时只显示当前来势，结算后无出手残影", async () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  const { snapshot, cue } = field();
  expect(cue()?.dataset.stage).toBe("ready");
  snapshot.value = { ...guardian, turn: 1, tell: "discern", effect: "guard", enemy: 130 };
  await nextTick();
  expect(cue()).toBeNull();
});

it.each([{ player: 0 }, { enemy: 0 }])("气势耗尽时旧来势不再触发预警 %o", exhausted => {
  expect(field({ ...guardian, ...exhausted }).cue()).toBeNull();
});
