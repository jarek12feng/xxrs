// @vitest-environment happy-dom
import { createApp, h } from "vue";
import { expect, it } from "vitest";
import { migrateSave } from "../src/core";
import { auctionFixture } from "../tools/auction-checkpoint";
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
