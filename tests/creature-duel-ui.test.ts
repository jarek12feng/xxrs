// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it, vi } from "vitest";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import OrdinarySpar from "../src/arena/OrdinarySpar.vue";
import { styleSoundKey } from "../src/scene2d/combat/style-sound";
it.each([
  ["赤背岩獾", "wild", "体力", "blade-pass"],
  ["巡廊石傀", "construct", "枢能", "vault-bronze"],
  ["荒冢符尸", "corpse", "阴气", "breath-cut"],
])("plays the committed %s tell and releases sound after contact", async (name, kind, energy, cue) => {
  const game = contestCheckpoint(false, "blade"),
    before = JSON.stringify(game);
  const audio = { play: vi.fn(), stop: vi.fn() };
  vi.useFakeTimers();
  const host = document.createElement("div");
  const app = createApp({ render: () => h(OrdinarySpar, { game, busy: false }) });
  app.provide(styleSoundKey, audio);
  app.mount(host);
  const click = async (selector: string) => {
    host.querySelector<HTMLButtonElement>(selector)!.click();
    await nextTick();
  };
  try {
    await click('[data-echo="' + name + '"]');
    await click(".spar-start");
    expect(host.querySelector(".rival-read")!.textContent).toContain(energy);
    const first = host.querySelector(".rival-read strong")!.textContent;
    await click('[data-combat-command="guard"]');
    expect(host.querySelector(".creature-cast")?.getAttribute("data-kind")).toBe(kind);
    expect(host.querySelector(".rival-cast b")?.textContent).toContain(first);
    await vi.advanceTimersByTimeAsync(575);
    expect(audio.play).toHaveBeenCalledWith(cue, "rival");
    await vi.advanceTimersByTimeAsync(1000);
    expect(audio.stop).toHaveBeenCalledWith("rival");
    expect(host.querySelector(".creature-cast")).toBeNull();
    if (kind === "corpse") {
      await click('[data-combat-command="discern"]');
      await vi.advanceTimersByTimeAsync(550);
      expect(host.textContent).toContain("阴丝已断");
    }
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
  expect(JSON.stringify(game)).toBe(before);
});
