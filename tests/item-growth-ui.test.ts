import { itemGrowthForgeCheckpoint } from "../tools/item-growth-checkpoint";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import { dispatch, validState, migrateSave, type Intent } from "../src/core";
import {
  journeyCheckpoint,
  journeyPlayer,
} from "../tools/foundation-journey-checkpoint";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import InventoryPanel from "../src/InventoryPanel.vue";
it("真实现场热点与按钮完成取戒，读档接续同一禁制，背包显示戒与载荷", async () => {
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "travel", destination: "ferry" });
  p.fight("well");
  const state = shallowRef(p.state),
    view = shallowRef("scene"),
    host = document.createElement("div");
  document.body.append(host);
  let serial = 0;
  const mount = () =>
    createApp({
      render: () =>
        h(view.value === "scene" ? FoundationPanel : InventoryPanel, {
          game: state.value,
          busy: false,
          onAct: (intent: Intent) => {
            state.value = dispatch(state.value, {
              ...intent,
              id: `cache-ui-${++serial}`,
            });
            expect(validState(state.value)).toBe(true);
          },
        }),
    });
  let app = mount();
  app.mount(host);
  const click = async (text: string) => {
    const button = [...host.querySelectorAll("button")].find((b) =>
      b.textContent?.includes(text),
    );
    expect(button, host.textContent ?? "").toBeTruthy();
    expect(button!.disabled).toBe(false);
    button!.click();
    await nextTick();
  };
  try {
    const before = structuredClone(state.value);
    expect(host.querySelector('[data-hotspot="cache"] .stone-casket')).not.toBeNull();
    await click("侧室石匣");
    expect(state.value).toEqual(before);
    const scene = () => host.querySelector('[data-stage="relic-cache"]')!;
    const orePieces = () => scene().querySelectorAll('[data-hotspot="ore"] .marrow-piece').length;
    expect(scene().querySelector('.narrative-inspector')).toBeNull();
    expect(scene().querySelectorAll('.narrative-goal p')).toHaveLength(1);
    expect(scene().querySelector('[data-hotspot="cache"] .stone-casket')).not.toBeNull();
    expect(orePieces()).toBe(2);
    await click("沉纹器髓 · 余2块");
    expect(scene().textContent).not.toContain("将一块器髓收入容器");
    expect(state.value).toEqual(before);
    await click("查看石匣铭文");
    expect(state.value.itemGrowth.discovered).toBe(true);
    expect(state.value.itemGrowth.collected).toBe(0);
    expect(state.value.month).toBe(before.month);
    expect(state.value.stones).toBe(before.stones);
    expect(scene().textContent).toContain("沉井未复");
    expect(scene().textContent).not.toContain("将一块器髓收入容器");
    const inspected = state.value;
    await click("沉纹器髓 · 余2块");
    const carry = [...scene().querySelectorAll("button")].find(b => b.textContent?.includes("将一块器髓收入容器"));
    expect(carry?.disabled).toBe(true);
    await click("查看石匣铭文");
    expect(state.value).toBe(inspected);
    // The command-built checkpoint has enough trained sense for the actual offered preparation.
    await click("以神识定阵");
    expect(host.querySelector('.cache-tell')?.textContent).toContain('两道刻线在潮痕下露了出来');
    const forecast = [...host.querySelectorAll('details')].find(d => d.querySelector('summary')?.textContent === '本段推演');
    expect(forecast?.open).toBe(false);
    expect(forecast?.textContent).toContain('辨读外环 · 解禁 +2');
    await click("辨读外环");
    state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
    app.unmount();
    app = mount();
    app.mount(host);
    await nextTick();
    expect(host.textContent).toContain("暗流回卷");
    expect(host.querySelector('.cache-receipt')?.textContent).toContain('潮痕摸到两道错开的刻线');
    expect(host.querySelector('.cache-tell')?.textContent).toContain('石脚一下轻、一下重');
    await click("托住阵脚");
    await click("探入取戒");
    expect(state.value.itemGrowth.ring).toBe(1);
    expect(scene().querySelector(".ring-reveal")?.textContent).toContain("栖尘戒");
    const won = state.value;
    await click("沉纹器髓 · 余2块");
    expect(state.value).toBe(won);
    expect(scene().querySelector(".ring-reveal")).toBeNull();
    expect(host.textContent).toContain("灵石240、3月");
    expect(host.textContent).toContain("灵石120");
    await click("将一块器髓收入容器");
    expect(state.value.itemGrowth.ore).toBe(1);
    expect(orePieces()).toBe(1);
    await click("查看石匣铭文");
    expect(scene().textContent).toContain("沉井未复");
    expect(state.value.itemGrowth.collected).toBe(1);
    await click("沉纹器髓 · 余1块");
    await click("请渡工分匣封装一块");
    expect(state.value.itemGrowth.packedOre).toBe(1);
    expect(orePieces()).toBe(0);
    expect(scene().textContent).not.toContain("将一块器髓收入容器");
    state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
    app.unmount();
    app = mount();
    app.mount(host);
    await click("侧室石匣");
    const empty = state.value;
    expect(scene().querySelector('.narrative-goal')?.textContent).toContain("两道湿痕");
    await click("器髓留下的凹痕");
    expect(scene().textContent).not.toContain("分匣封装一块");
    await click("查看石匣铭文");
    expect(state.value).toBe(empty);
    // Importing another earned save must close the old local chamber inspector.
    state.value = itemGrowthForgeCheckpoint();
    await nextTick();
    expect(host.querySelector('[aria-label="沉井侧室 · 前人遗物"]')).toBeNull();
    expect(host.textContent).toContain("听松行前居");
    view.value = "inventory";
    await nextTick();
    expect(host.textContent).toContain("栖尘戒");
    expect(host.textContent).toContain("大件载荷 2 / 4");
    expect(
      host.querySelector('img[src="/art/item-growth/relic-ring.webp"]'),
    ).not.toBeNull();
  } finally {
    app.unmount();
    host.remove();
  }
});
