// @vitest-environment happy-dom
import { createApp, nextTick, h } from "vue";
import { expect, it, vi } from "vitest";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import OrdinarySpar from "../src/arena/OrdinarySpar.vue";
import { schools, schoolName } from "../src/combat/ordinary";
it("displays the chosen style, plays the committed move and discards the practice", async () => {
  const game = contestCheckpoint(false, "blade"),
    before = JSON.stringify(game);
  vi.useFakeTimers();
  try {
    for (const school of schools) {
      const host = document.createElement("div");
      const app = createApp({ render: () => h(OrdinarySpar, { game, busy: false }) });
      app.mount(host);
      try {
        const click = async (selector: string) => {
          host.querySelector<HTMLButtonElement>(selector)!.click();
          await nextTick();
        };
        await click('button[data-school="' + school + '"]');
        await click(".spar-start");
        expect(host.querySelector(".rival-read")?.textContent).toContain(schoolName(school));
        const skill = host.querySelector(".rival-read strong")!.textContent;
        await click('[data-combat-command="guard"]');
        expect(host.querySelector(".rival-cast")?.getAttribute("data-school")).toBe(school);
        expect(host.querySelector(".rival-cast")?.textContent).toContain(skill);
        expect(host.querySelector(".rival-cast")?.getAttribute("data-temper")).toBe("bold");
        await vi.advanceTimersByTimeAsync(1800);
        expect(host.textContent).toContain("承伤");
        expect(host.querySelector(".rival-cast")).toBeNull();
      } finally {
        app.unmount();
      }
    }
  } finally {
    vi.useRealTimers();
  }
  expect(JSON.stringify(game)).toBe(before);
});
