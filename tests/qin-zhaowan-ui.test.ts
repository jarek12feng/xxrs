// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it, vi } from "vitest";
import QinStory from "../src/qin-zhaowan/QinStory.vue";
import { providePeerArt } from "../src/presentation/use-peer-art";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";

it("听雪出鞘，来招与施法动作沿用落招前的刀势，亮出下一合灵力", async () => {
  const game = journeyCheckpoint("male", false, "wood", "blade");
  game.realm = 2;
  game.month = 1100;
  game.proofChronicle = { entries: [
    { fact:"bloodEdge", realm:2, month:game.month-3 },
    { fact:"qinWords", realm:2, month:game.month },
  ] };
  vi.useFakeTimers();
  const host = document.body.appendChild(document.createElement("div"));
  const act = vi.fn();
  const app = createApp({ setup() { providePeerArt(() => game); }, render: () => h(QinStory, { game, busy:false, onAct:act }) });
  const click = async (selector: string) => {
    const button = document.querySelector<HTMLButtonElement>(selector);
    expect(button, selector).toBeTruthy();
    button!.click();
    await nextTick();
  };
  try {
    app.mount(host);
    await click(".qin-entry");
    const blade = "/art/peer-realms/qin-golden-ready.webp";
    expect(document.querySelector(".actor.right")?.getAttribute("src")).toBe(blade);
    await click(".old-blade .blade-words");
    await click(".old-blade .blade-actions button");
    expect(document.querySelector(".combat-enemy img")?.getAttribute("src")).toBe(blade);
    expect(document.querySelector(".old-blade .rival-read")?.textContent).toContain("逆水撩刀");
    await click(".old-blade .combat-tabs button:nth-child(2)");
    await click('.old-blade [data-combat-command="swordRush"]');
    expect(document.querySelector(".old-blade .rival-cast")?.textContent).toContain("逆水撩刀");
    await vi.advanceTimersByTimeAsync(1500);
    expect(document.querySelector(".old-blade .rival-read")?.textContent).toContain("你 4/6");
    expect(document.querySelector(".old-blade .contact")?.textContent).toContain("追风连剑");
    expect(act).not.toHaveBeenCalled();
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});
