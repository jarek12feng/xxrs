// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { createCultivator } from "../tools/cultivator-fixture";
import MistPanel from "../src/MistPanel.vue";
import { shrineSeasons } from "../src/world-revisits/seasons";

it.each(["roots", "supplies"] as const)("山祠%s沿年月更换旧物，查看和读档不再给药", async choice => {
  const start = createCultivator("归山", "wood", 42);
  start.adventure.mist.stage = "shrine";
  start.adventure.rescueChoice = choice;
  const game = shallowRef(start);
  const act = vi.fn();
  const host = document.createElement("div");
  const app = createApp({ render: () => h(MistPanel, { game: game.value, busy: false, onAct: act }) });
  const bed = () => host.querySelector<HTMLButtonElement>('[data-hotspot="old-bed"]');
  app.mount(host);
  try {
    for (const [month, era] of [[11, 0], [12, 1], [239, 1], [240, 2], [1199, 2], [1200, 3]] as const) {
      game.value = { ...start, month };
      await nextTick();
      expect(bed()?.querySelector(".old-bed")?.getAttribute("data-era")).toBe(String(era));
      expect(!!host.querySelector(".wall-vine")).toBe(choice === "roots" && era >= 2);
      expect(!!bed()?.querySelector(".medicine-rack")).toBe(choice === "supplies" && era >= 1);
      expect(bed()?.querySelectorAll(".tag").length).toBe(choice === "supplies" ? era : 0);
    }
    const before = JSON.stringify(game.value);
    bed()!.click();
    await nextTick();
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain(shrineSeasons(game.value));
    expect(shrineSeasons(game.value)).toContain(choice === "roots" ? "石缝" : "四株");
    expect(shrineSeasons(game.value)).not.toContain("白发药工");
    const inspect = [...host.querySelectorAll("button")].find(b => b.textContent?.includes(choice === "roots" ? "叶背" : "篱脚"));
    inspect!.click();
    await nextTick();
    expect(host.textContent).toContain(choice === "roots" ? "一线银白" : "第一道篱绳");
    expect(JSON.stringify(game.value)).toBe(before);
    game.value = JSON.parse(before);
    await nextTick();
    expect(bed()?.querySelector(".old-bed")?.getAttribute("data-era")).toBe("3");
    game.value = { ...start, adventure: { ...start.adventure, rescueChoice: "legacy" } };
    await nextTick();
    expect(bed()).toBeNull();
    expect(host.querySelector(".wall-vine")).toBeNull();
    expect(act).not.toHaveBeenCalled();
  } finally {
    app.unmount();
  }
});
