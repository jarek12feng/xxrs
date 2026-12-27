// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { openRival, rivalCast } from "../src/combat/rivals";
import CombatField from "../src/scene2d/combat/CombatField.vue";
import type { CombatSnapshot } from "../src/scene2d/combat/sequence";
import { styleSoundKey } from "../src/scene2d/combat/style-sound";
import { createGame } from "../src/core";
import { heroArt } from "../src/presentation/art";

it.each([
  ["殷烬", 1, "guest-duel/yin-jin", "lantern", "breath-cut"],
  ["桑岫", 1, "guest-duel/sang-xiu", "marten", "blade-pass"],
  ["罗砺", 1, "foundation-journey/rank-luoli", "cleave", "vault-bronze"],
  ["纪闻霜", 2, "conclave/ji-wenshuang-v1", "frost", "blade-ring"],
  ["沈渡虚", 3, "characters/market-steward", "gate", "breath-cut"],
  ["贺崇", 3, "secret-pact/he-chong-combat", "crescent", "blade-ring"],
] as const)(
  "%s retains the committed cast and correct reach, cleans audio on skip",
  async (name, realm, asset, motion, cue) => {
    vi.useFakeTimers();
    const game = createGame("行者", "wood", 42, "insightful", "male");
    const d = { hp: 80, enemy: 100, turn: 0, enemyScale: 10 ** realm, ...openRival(161, name) };
    const rival = rivalCast(d, name, 100)!;
    const snapshot = shallowRef<CombatSnapshot>({
      id: "spar",
      player: 80,
      enemy: 100,
      enemyImage: "/art/" + asset + ".webp",
      enemyName: name,
      turn: 0,
      effect: "none",
      tell: "guard",
      rival,
    });
    const host = document.createElement("div");
    const audio = { play: vi.fn(), stop: vi.fn() };
    const app = createApp({
      render: () =>
        h(CombatField, { snapshot: snapshot.value, hero: heroArt(game), heroName: game.name, realm }),
    });
    app.provide(styleSoundKey, audio);
    app.mount(host);
    try {
      expect(host.querySelector(".rival-cast")).toBeNull();
      snapshot.value = {
        ...snapshot.value,
        player: 68,
        enemy: 72,
        turn: 1,
        effect: "strike",
        rival: undefined,
      };
      await nextTick();
      await vi.advanceTimersByTimeAsync(240);
      const field = host.querySelector(".combat-field")!;
      expect(field.hasAttribute("data-footwork")).toBe(!!rival.melee);
      expect(field.hasAttribute("data-pressure")).toBe(!!rival.melee);
      const cast = host.querySelector(".rival-cast")!;
      expect(cast.getAttribute("data-motion")).toBe(motion);
      expect(cast.textContent).toContain(rival.skill.name);
      expect(!!cast.querySelector(".answer")).toBe(!rival.melee);
      if (motion === "marten") expect(cast.querySelector("img.spirit-marten")).toBeTruthy();
      if (motion === "lantern") expect(cast.querySelector(".blood-flame")).toBeTruthy();
      await vi.advanceTimersByTimeAsync(190);
      expect(audio.play).toHaveBeenCalledWith(cue, "rival");
      host.querySelector<HTMLButtonElement>(".combat-skip button")!.click();
      await nextTick();
      expect(host.querySelector(".rival-cast")).toBeNull();
      expect(audio.stop).toHaveBeenCalledWith("rival");
    } finally {
      app.unmount();
      vi.useRealTimers();
    }
  },
);
