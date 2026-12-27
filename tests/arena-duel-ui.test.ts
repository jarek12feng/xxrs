// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { dispatch, type Intent } from "../src/core";
import { styleSoundKey } from "../src/scene2d/combat/style-sound";
import SocialPanel from "../src/SocialPanel.vue";
import { arenaFixture } from "../tools/growth-balance";

it.each([
  [0, "mountain", "vault-bronze"],
  [1, "swallow", "blade-ring"],
  [2, "stars", "breath-draw"],
] as const)("试剑榜第 %i 场所见的来招与落点、收声相符", async (opponent, motion, sound) => {
  const game = shallowRef(arenaFixture("spring",42,"vial","herb","low",opponent));
  const audio = { play: vi.fn(), stop: vi.fn() };
  const host = document.createElement("div");
  const app = createApp({ render: () => h(SocialPanel, {
    game: game.value, mode:"arena", busy:false, running:false,
    onAct: (intent: Intent) => { game.value = dispatch(game.value, { ...intent, id:"act" }); },
  }) });
  vi.useFakeTimers();
  app.provide(styleSoundKey, audio);
  app.mount(host);
  try {
    const read = host.querySelector(".rival-read");
    expect(read?.textContent).toContain("灵力");
    const skill = read!.querySelector("strong")!.textContent;
    host.querySelector<HTMLButtonElement>('[data-combat-command="endure"]')!.click();
    await nextTick();
    expect(host.querySelector(".rival-cast")?.getAttribute("data-motion")).toBe(motion);
    expect(host.querySelector(".rival-cast b")?.textContent).toContain(skill);
    await vi.advanceTimersByTimeAsync(490);
    expect(audio.play).toHaveBeenCalledWith(sound, "rival");
    await vi.advanceTimersByTimeAsync(1000);
    expect(audio.stop).toHaveBeenCalledWith("rival");
    expect(host.querySelector(".rival-cast")).toBeNull();
    expect(host.querySelector(".combat-receipt")?.textContent).toContain(skill);
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});
