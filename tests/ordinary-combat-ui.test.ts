// @vitest-environment happy-dom
import { createApp, nextTick, h } from "vue";
import { expect, it, vi } from "vitest";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import OrdinarySpar from "../src/arena/OrdinarySpar.vue";
import { createGame } from "../src/core";
import { schools, schoolName } from "../src/combat/ordinary";
it.each([
  ["blade", "听松剑经", "追风连剑", "松针穿隙", ["strike"]],
  ["renew", "长春诀", "青木缚形", "枯木抽青", ["guard"]],
  ["spell", "归元息", "抱元守一", "归元返震", ["strike", "discern"]],
] as const)("同境切磋可选散修 %s，按已结算的起手显示下一式", async (school, manual, first, next, opening) => {
  vi.useFakeTimers();
  const game = createGame("林昭", "wood", 42, "insightful", "male");
  game.qi = 300;
  game.foundation = 24;
  game.herbs = 12;
  game.journey.main = school === "renew" ? "spring" : school === "spell" ? "breath" : "blade";
  const host = document.createElement("div");
  const app = createApp({ render: () => h(OrdinarySpar, { game, busy: false }) });
  try {
    app.mount(host);
    const click = async (selector: string) => {
      host.querySelector<HTMLButtonElement>(selector)!.click();
      await nextTick();
    };
    Array.from(host.querySelectorAll("button")).find(b => b.textContent === "散修")!.click();
    await click('[data-school="' + school + '"]');
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toContain("《" + manual + "》");
    await click(".spar-start");
    expect(host.querySelector(".rival-read strong")?.textContent).toBe(first);
    for (const move of opening) {
      await click('[data-combat-command="' + move + '"]');
      await vi.advanceTimersByTimeAsync(1800);
    }
    expect(host.querySelector(".rival-read strong")?.textContent).toBe(next);
    expect(game.herbs).toBe(12);
  } finally {
    app.unmount();
    vi.useRealTimers();
  }
});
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
