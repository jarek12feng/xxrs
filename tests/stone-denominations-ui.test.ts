// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { auctionFixture } from "../tools/auction-checkpoint";
import AuctionScene from "../src/auction/AuctionScene.vue";
import InventoryPanel from "../src/InventoryPanel.vue";

it("大额钱包只读拆分，打开行囊不改变旧档", () => {
  const s = auctionFixture();
  s.stones = 1012345;
  const before = structuredClone(s),
    host = document.createElement("div");
  const app = createApp({
    render: () => h(InventoryPanel, { game: s, busy: false }),
  });
  try {
    app.mount(host);
    expect(host.textContent).toContain("1 极品 1 上品 23 中品 45 下品");
    expect(s).toEqual(before);
    expect(migrateSave(s)).toEqual(s);
  } finally {
    app.unmount();
  }
});
it("拍卖下品输入与拆分预览一致，真实竞价扣原金额且可重载", async () => {
  const state = shallowRef(auctionFixture()),
    host = document.createElement("div");
  state.value.stones = 12345;
  let serial = 0;
  const app = createApp({
    render: () =>
      h(AuctionScene, {
        game: state.value,
        busy: false,
        venue: "market",
        onAct: (intent: Intent) => {
          state.value = dispatch(state.value, {
            ...intent,
            id: `denom-${++serial}`,
          });
        },
      }),
  });
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")]
      .filter((b) => b.textContent?.includes(label))
      .at(-1)!;
    expect(button, label).toBeTruthy();
    expect(button.disabled, label).toBe(false);
    button.click();
    await nextTick();
  };
  try {
    app.mount(host);
    await click("拍卖管事");
    await click("领取目录");
    await click("查看拍品");
    const input = host.querySelector("input")!;
    expect(host.textContent).toContain("下品灵石等值");
    input.value = "12345";
    input.dispatchEvent(new Event("input"));
    await nextTick();
    expect(host.textContent).toContain("拟设上限 1 上品 23 中品 45 下品");
    await click("设定上限");
    expect(state.value.treasures.auction!.budget).toBe(12345);
    await click("入席参拍");
    const before = state.value.stones;
    while (state.value.treasures.auction!.index === 0) await click("出价 ");
    const paid = state.value.treasures.auction!.lots[0]!.paid;
    expect(state.value.stones).toBe(before - paid);
    expect(validState(state.value)).toBe(true);
    expect(migrateSave(state.value)).toEqual(state.value);
    input.value = "0.5";
    input.dispatchEvent(new Event("input"));
    await nextTick();
    expect(host.textContent).not.toContain("拟设上限");
    const setBudget = [...host.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("设定上限"),
    )!;
    expect(setBudget.disabled).toBe(true);
  } finally {
    app.unmount();
  }
});
