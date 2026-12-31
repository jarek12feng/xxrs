// @vitest-environment happy-dom
import { nascentFighter } from "./realm-fixtures";
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { migrateSave } from "../src/core";
import GearPower from "../src/feedback/GearPower.vue";
import TreasurePanel from "../src/treasures/TreasurePanel.vue";
const late = nascentFighter();

it("定神珠出战、收回和重新出战时同步刷新元婴护体及古鉴连招", async () => {
  const state = migrateSave(late);
  state.treasures.rare = { found: ["mirror"], bonded: "mirror", misses: 0 };
  const game = shallowRef(state);
  const root = document.createElement("div");
  const app = createApp({ render: () => h(GearPower, { game: game.value }) });
  app.mount(root);
  try {
    const summary = () => root.querySelector("summary")!.textContent!;
    expect(summary()).toContain("护体 36000");
    expect(summary()).toContain("守势化劲 → 护识反照");
    expect(summary()).toContain("含霜古鉴");
    game.value = { ...state, treasures: { ...state.treasures, artifacts: [] } };
    await nextTick();
    expect(summary()).toContain("护体 30000");
    expect(summary()).toContain("缺少");
    expect(summary()).not.toContain("护识反照");
    game.value = state;
    await nextTick();
    expect(summary()).toContain("护识反照");
  } finally {
    app.unmount();
  }
});

it("收回默认选中的定神珠后仍可原位出战，详情不跳到镇潮印", async () => {
  const game = shallowRef(migrateSave(late));
  game.value.victoryArts = [{ main: "blade", tool: "spiritPearl", origin: "vault" }];
  const root = document.createElement("div");
  const app = createApp({
    render: () => h(TreasurePanel, {
      game: game.value, busy: false,
      onAct: () => {
        game.value = { ...game.value, treasures: { ...game.value.treasures, artifacts: [] } };
      },
    }),
  });
  app.mount(root);
  try {
    const selected = () => root.querySelector(".collection-grid [aria-pressed=true]")!.textContent!;
    expect(selected()).toContain("定神珠");
    expect(root.textContent).toContain("珠光点穴」 · 可首合引动");
    expect(root.textContent).toContain("背潮寻穴");
    const take = [...root.querySelectorAll("button")].find(b => b.textContent?.includes("收回此宝"));
    take!.click();
    await nextTick();
    expect(selected()).toContain("定神珠");
    expect(selected()).not.toContain("出战");
    expect(root.textContent).toContain("珠光点穴」 · 待换回此搭配");
  } finally {
    app.unmount();
  }
});
