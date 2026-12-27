// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { createGame } from "../src/core";
import { heroArt } from "../src/presentation/art";
import { challenges } from "../src/foundation-journey/content";
import { openRival, rivalCast } from "../src/combat/rivals";
import { styleSoundKey } from "../src/scene2d/combat/style-sound";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";
import CombatField from "../src/scene2d/combat/CombatField.vue";

it("loads only the active pair and waits for both atlases before changing poses", async () => {
  vi.useFakeTimers();
  const files = new Map<string, () => void>();
  vi.stubGlobal(
    "Image",
    class {
      onload?: () => void;
      naturalWidth = 0;
      naturalHeight = 0;
      set src(path: string) {
        if (!path.startsWith("/art/guest-duel/")) return;
        const bytes = readFileSync("public" + path);
        expect(bytes.toString("ascii", 8, 16)).toBe("WEBPVP8X");
        expect(bytes[20]! & 16).toBe(16);
        this.naturalWidth = bytes.readUIntLE(24, 3) + 1;
        this.naturalHeight = bytes.readUIntLE(27, 3) + 1;
        files.set(path, () => this.onload?.());
      }
    },
  );
  const game = createGame("行者", "wood", 42, "insightful", "male");
  const foe = challenges.rankBeast;
  const rival = rivalCast(
    { hp: 800, enemy: 1500, turn: 0, ...openRival(game.version, foe.foe) },
    foe.foe,
    1500,
  );
  const state = shallowRef<CombatSnapshot>({
    id: "rankBeast",
    player: 800,
    enemy: 1500,
    enemyName: foe.foe,
    enemyImage: foe.image,
    turn: 0,
    effect: "none",
    tell: "guard",
    rival,
  });
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(CombatField, { snapshot: state.value, hero: heroArt(game), heroName: game.name, realm: 1 }),
  });
  try {
    app.mount(host);
    expect(files.size).toBe(2);
    files.get("/art/guest-duel/sang-xiu-poses.webp")!();
    state.value = { ...state.value, turn: 1, effect: "guard", enemy: 1200 };
    await nextTick();
    files.get("/art/guest-duel/marten-poses.webp")!();
    await vi.advanceTimersByTimeAsync(250);
    expect(host.querySelector(".guest-frame, .pet-path i")).toBeNull();
    await vi.advanceTimersByTimeAsync(800);
    state.value = { ...state.value, turn: 2, enemy: 900 };
    await nextTick();
    await vi.advanceTimersByTimeAsync(250);
    expect(host.querySelector<HTMLElement>(".guest-frame")?.style.backgroundPosition).toContain("100%");
    expect(host.querySelector<HTMLElement>(".pet-path i")?.style.backgroundPosition).toContain("100%");
    await vi.advanceTimersByTimeAsync(900);
    expect(host.querySelector(".guest-frame")).toBeNull();
  } finally {
    app.unmount();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

it.each([
  ["rankBeast", "gg", 2, "guard", "guard", "lift", "direct", "flight", "direct", "land", "风爪合袭"],
  ["rankBeast", "ss", 0, "discern", "strike", "summon", "summon", "bound", "summon", "protect", "回护卸力"],
  ["rankBeast", "ss", 0, "discern", "discern", "summon", "summon", "bound", "stagger", "land", "回护被破"],
  ["rankBeast", "sg", 1, "discern", "discern", "seal", "seal", "bound", "stagger", "land", "合围已散"],
  ["rankBlood", "gs", 1, "discern", "discern", "seal", "draw", "", "stagger", "", "血线已断"],
  ["rankBlood", "gs", 2, "guard", "strike", "lift", "direct", "", "direct", "", "双焰焚心"],
] as const)(
  "stages %s %s %i responding with %s / %s",
  async (id, history, focus, tell, effect, windup, cast, pet, impact, landing, label) => {
    vi.useFakeTimers();
    const audio = { play: vi.fn(), stop: vi.fn() };
    const game = createGame("行者", "wood", 42, "insightful", "male");
    const foe = challenges[id];
    const d = { hp: 800, enemy: 1000, turn: 2, ...openRival(game.version, foe.foe) };
    d.rival!.history = history;
    d.rival!.pools.focus = focus;
    const rival = rivalCast(d, foe.foe, 1500)!;
    const state = shallowRef<CombatSnapshot>({
      id,
      player: 800,
      enemy: 1000,
      enemyName: foe.foe,
      enemyImage: foe.image,
      turn: 2,
      effect: "guard",
      tell,
      rival,
    });
    const host = document.createElement("div");
    const app = createApp({
      render: () =>
        h(CombatField, { snapshot: state.value, hero: heroArt(game), heroName: game.name, realm: 1 }),
    });
    app.provide(styleSoundKey, audio);
    app.mount(host);
    const check = (pose: string, animal?: string) => {
      expect(host.querySelector(".combat-enemy")?.getAttribute("data-guest-pose")).toBe(pose);
      if (animal) expect(host.querySelector("[data-marten]")?.getAttribute("data-marten")).toBe(animal);
    };
    try {
      expect(foe.image).toContain("/guest-duel/");
      state.value = {
        ...state.value,
        turn: 3,
        effect,
        player: impact === "stagger" ? 800 : 680,
        enemy: 800,
        rival: undefined,
        tell: "strike",
      };
      await nextTick();
      check(windup);
      if (pet) expect(audio.play).toHaveBeenCalledWith("bell-ward", "rival");
      await vi.advanceTimersByTimeAsync(205);
      check(cast, pet);
      await vi.advanceTimersByTimeAsync(240);
      check(impact, landing);
      expect(host.querySelector(".rival-cast b")?.textContent).toContain(label);
      expect(!!host.querySelector(".pet-ward")).toBe(label === "回护卸力");
      expect(!!host.querySelector(".shards")).toBe(impact === "stagger");
      if (landing === "protect") expect(audio.play).toHaveBeenCalledWith("vault-bronze", "rival");
      if (impact === "stagger") expect(audio.play).toHaveBeenCalledWith("breath-cut", "rival");
      await vi.advanceTimersByTimeAsync(315);
      if (pet) expect(host.querySelector("[data-marten]")?.getAttribute("data-marten")).toBe("bound");
      host.querySelector<HTMLButtonElement>(".combat-skip button")!.click();
      await nextTick();
      expect(host.querySelector("[data-guest-pose], .pet-ward, [data-marten], .shards")).toBeNull();
      expect(audio.stop).toHaveBeenCalledWith("rival");
    } finally {
      app.unmount();
      vi.useRealTimers();
    }
  },
);
