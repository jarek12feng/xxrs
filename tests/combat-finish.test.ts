// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect, vi } from "vitest";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import CombatFinish from "../src/scene2d/combat/CombatFinish.vue";
import ShadowFinish from "../src/scene2d/combat/ShadowFinish.vue";
import type { CombatBeat, CombatSnapshot } from "../src/scene2d/combat/sequence";

const won: CombatSnapshot = {
  id: "rank5", turn: 1, player: 800, enemy: 0, enemyMax: 600,
  enemyName: "邱星罗", enemyImage: "/art/characters/qiuxingluo.webp", effect: "strike",
};
function landing(patch: Partial<CombatSnapshot> = {}): CombatBeat {
  return {
    phase: "impact", impactMs: 520, phaseMs: 300, previousPlayer: 800, previousEffect: "none",
    playerLost: 0, enemyLost: 600, snapshot: { ...won, ...patch },
  };
}

it("大境界领先且首合削尽满势才压阵，具名修士退步而不化碎片", async () => {
  const beat = shallowRef<CombatBeat>(landing());
  const lead = shallowRef(1);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(CombatFinish, { beat: beat.value, realmLead: lead.value }) });
  app.mount(host);
  try {
    const wave = host.querySelector('[data-combat-finish="retreat"][data-overwhelm]');
    expect(wave).toBeTruthy();
    expect(wave?.querySelector(".dust")).toBeTruthy();
    expect(wave?.querySelector(".shard")).toBeNull();
    beat.value = { ...beat.value, phase: "return" };
    await nextTick();
    expect(host.querySelector("[data-overwhelm]")).toBe(wave);
    for (const b of [landing({ turn: 2 }), { ...landing(), enemyLost: 80 }]) {
      beat.value = b;
      await nextTick();
      expect(host.querySelector("[data-overwhelm]")).toBeNull();
    }
    beat.value = landing();
    lead.value = 0;
    await nextTick();
    expect(host.querySelector("[data-overwhelm]")).toBeNull();
    expect(host.querySelector(".dust")).toBeTruthy();
  } finally {
    app.unmount();
  }
});

it("石傀碎裂、妖兽消散；非击破、失手、同归于尽或场景操作不显示胜势", async () => {
  const beat = shallowRef<CombatBeat>(landing({ enemyImage: "/art/characters/golem.webp", enemyName: "沉井石傀" }));
  const host = document.createElement("div");
  const app = createApp({ render: () => h(CombatFinish, { beat: beat.value }) });
  app.mount(host);
  try {
    expect(host.querySelector('[data-combat-finish="stone"] .fracture')).toBeTruthy();
    beat.value = landing({ enemyImage: "/art/scene2d/spring-python-v1.png", enemyName: "护泉青鳞蟒" });
    await nextTick();
    expect(host.querySelector('[data-combat-finish="beast"] .shard')).toBeTruthy();
    expect(host.querySelector(".fracture")).toBeNull();
    for (const b of [
      landing({ player: 0 }), landing({ enemy: 15 }), landing({ fieldwork: true }),
      { ...landing(), phase: "strike" as const }, { ...landing(), enemyLost: 0 },
    ]) {
      beat.value = b;
      await nextTick();
      expect(host.querySelector("[data-combat-finish]")).toBeNull();
    }
  } finally {
    app.unmount();
  }
});

it("阵影重访只在一合越境取胜时落印，阵中人影消散与真身败退分开", async () => {
  const turn = shallowRef(1);
  const lead = shallowRef(0);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(ShadowFinish, { lead: lead.value, turn: turn.value, foe: "qiu" }) });
  app.mount(host);
  try {
    expect(host.querySelector('[data-combat-finish="shadow"] .shard')).toBeTruthy();
    expect(host.querySelector("[data-overwhelm]")).toBeNull();
    lead.value = 1;
    await nextTick();
    expect(host.querySelector("[data-overwhelm] .seal")).toBeTruthy();
    turn.value = 2;
    await nextTick();
    expect(host.querySelector("[data-overwhelm]")).toBeNull();
  } finally {
    app.unmount();
  }
});

it("实战越境击破与最后一击同步，跳过时保留落败姿态，不重播压制", async () => {
  vi.useFakeTimers();
  const host = document.createElement("div");
  const state = shallowRef<CombatSnapshot>({ ...won, turn: 0, enemy: 600, effect: "none" });
  const app = createApp({
    render: () => h(CombatField, { snapshot: state.value, hero: "hero-male-qi", heroName: "行者" }),
  });
  app.mount(host);
  try {
    state.value = { ...won, realmLead: 1 };
    await nextTick();
    await vi.advanceTimersByTimeAsync(419);
    expect(host.querySelector("[data-overwhelm]")).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(host.querySelector(".combat-enemy > [data-overwhelm]")).toBeTruthy();
    expect(host.querySelector(".combat-loss")?.textContent).toBe("−600");
    host.querySelector<HTMLButtonElement>("[data-combat-skip]")!.click();
    await nextTick();
    expect(host.querySelector("[data-combat-finish]")).toBeNull();
    expect(host.querySelector(".combat-enemy[data-defeated]")).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});
